import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PRODUCT_NAME } from '#api/constants/product-config'

const APP_FOLDER = join(import.meta.dir, '../../../packages/app')
const PAGE_FILE = join(APP_FOLDER, 'components/dashboard/dashboard-authorize.tsx')
const REACT = Bun.resolveSync('react', APP_FOLDER)
const REACT_DOM = Bun.resolveSync('react-dom/client', join(import.meta.dir, '../../../packages/ui'))
const ROUTER = Bun.resolveSync('react-router', APP_FOLDER)
const ALLOW = '[data-demo="authorize-allow"]'

const REQUEST = {
  client: 'Claude',
  redirectHost: 'program.example',
  local: false,
  app: false,
  access: 'sending',
  signedIn: true,
  confirm: false,
  workspaces: [{ id: 'ws_1', name: 'Acme', current: true, allowed: true }],
}

const PROBE = `
  import { DashboardAuthorize } from ${JSON.stringify(PAGE_FILE)}
  import { createElement } from ${JSON.stringify(REACT)}
  import { createRoot } from ${JSON.stringify(REACT_DOM)}
  import { MemoryRouter } from ${JSON.stringify(ROUTER)}
  const seen = { decisions: [], root: null, host: null }
  globalThis.fetch = async (url, init) => {
    if (init?.method === 'POST') {
      seen.decisions.push(JSON.parse(init.body))
      return Response.json({ redirect: '#' + (seen.decisions.at(-1).allow ? 'allowed' : 'denied') })
    }
    return Response.json(globalThis.request)
  }
  const frame = () => new Promise((resolve) => setTimeout(resolve, 10))
  globalThis.opened = async (request) => {
    seen.root?.unmount()
    seen.host?.remove()
    seen.decisions = []
    globalThis.request = request
    seen.host = document.createElement('div')
    document.body.append(seen.host)
    seen.root = createRoot(seen.host)
    seen.root.render(createElement(MemoryRouter, { initialEntries: ['/authorize?request=abc'] }, createElement(DashboardAuthorize)))
    while (!document.querySelector(${JSON.stringify(ALLOW)})) await frame()
    return JSON.stringify({ title: document.querySelector('h1').textContent, text: seen.host.querySelector('main').textContent })
  }
  globalThis.pressed = (ways) => {
    const button = document.querySelector(${JSON.stringify(ALLOW)})
    if (ways.includes('click')) button.click()
    if (ways.includes('enter')) button.form.requestSubmit()
    return button.disabled
  }
  globalThis.decided = () => JSON.stringify(seen.decisions)
  globalThis.waited = async (what) => {
    const until = performance.now() + 5000
    while (performance.now() < until) {
      const button = document.querySelector(${JSON.stringify(ALLOW)})
      if (what === 'ready' ? button?.disabled === false : seen.decisions.length > 0) return true
      await frame()
    }
    return false
  }
`

const folder = await mkdtemp(join(tmpdir(), 'consent-page-'))

const pageWithProbe = async (): Promise<string> => {
  const entry = join(folder, 'probe.ts')
  const page = join(folder, 'page.html')
  await Bun.write(entry, PROBE)
  const built = await Bun.build({
    entrypoints: [entry],
    target: 'browser',
    format: 'iife',
    define: {
      'import.meta.env': JSON.stringify({
        VITE_PUBLIC_SURFACE: 'dashboard',
        VITE_PUBLIC_BACKEND_URL: 'https://api.product.test',
      }),
      'process.env.NODE_ENV': '"production"',
    },
    loader: { '.css': 'text', '.svg': 'text', '.png': 'text', '.woff2': 'text' },
  })
  const code = (await built.outputs[0]!.text()).replaceAll('</script', '<\\/script')
  await Bun.write(page, `<!doctype html><meta charset="utf-8"><body><script>${code}</script></body>`)
  return page
}

const openedView = async (
  name: string,
  backend: Bun.WebView.ConstructorOptions['backend'],
  page: string,
) => {
  try {
    const view = new Bun.WebView({ width: 1000, height: 1400, backend })
    await view.navigate(`file://${page}`)
    return { name, view }
  } catch {
    return null
  }
}

const page = await pageWithProbe()
const engines = (
  await Promise.all([
    openedView('WebKit', 'webkit', page),
    openedView('Chrome', { type: 'chrome', url: false }, page),
  ])
).filter((engine) => engine !== null)

const opened = async (
  view: Bun.WebView,
  request: Record<string, unknown> = {},
): Promise<{ title: string; text: string }> =>
  JSON.parse(await view.evaluate<string>(`opened(${JSON.stringify({ ...REQUEST, ...request })})`))

const decisions = async (view: Bun.WebView): Promise<{ allow: boolean }[]> =>
  JSON.parse(await view.evaluate<string>('decided()'))

afterAll(async () => {
  engines.forEach(({ view }) => view.close())
  await rm(folder, { recursive: true, force: true })
})

describe.skipIf(engines.length === 0)('the page that asks whether a program may act', () => {
  test('takes no Allow in the moment it appears or comes to the front, and takes it after', async () => {
    await Promise.all(
      engines.map(async ({ view }) => {
        await opened(view)
        expect(await view.evaluate<boolean>("pressed(['click', 'enter'])")).toBe(true)
        expect(await decisions(view)).toEqual([])
        expect(await view.evaluate<boolean>("waited('ready')")).toBe(true)
        await view.evaluate("window.dispatchEvent(new Event('focus'))")
        expect(await view.evaluate<boolean>("pressed(['click', 'enter'])")).toBe(true)
        expect(await decisions(view)).toEqual([])
        expect(await view.evaluate<boolean>("waited('ready')")).toBe(true)
        await view.evaluate("pressed(['enter'])")
        expect(await view.evaluate<boolean>("waited('decided')")).toBe(true)
        expect((await decisions(view)).map((one) => one.allow)).toEqual([true])
      }),
    )
  })

  test('needs no pause where a code has to be typed first', async () => {
    await Promise.all(
      engines.map(async ({ view }) => {
        await opened(view, { confirm: true })
        expect(await view.evaluate<boolean>("pressed(['click'])")).toBe(false)
        expect(await decisions(view)).toEqual([])
      }),
    )
  })

  test('names a program on the internet by its host, and an app by what it is and what it opens', async () => {
    await Promise.all(
      engines.map(async ({ view }) => {
        const site = await opened(view)
        expect(site.title).toBe(`program.example wants to use ${PRODUCT_NAME}`)
        expect(site.text).toContain('Allow it only if you trust program.example.')
        const app = await opened(view, { app: true, redirectHost: 'claude.ai:/callback' })
        expect(app.title).toBe(`An app on this device wants to use ${PRODUCT_NAME}`)
        expect(app.text).toContain('the app that opens claude.ai:/callback')
        expect(app.text).toContain('It calls itself Claude, a name the program chose for itself.')
        const local = await opened(view, { local: true, redirectHost: 'localhost:50000' })
        expect(local.title).toBe(`Claude wants to use ${PRODUCT_NAME}`)
      }),
    )
  })
})
