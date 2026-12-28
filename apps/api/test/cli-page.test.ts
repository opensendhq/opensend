import { afterAll, describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runCli } from '@open-send/cli/run'
import { CLI_BIN, CLI_EXITS } from '@open-send/cli/constants/cli'
import { CLI_PAGE_NOT_SIGNED_IN, CLI_PAGE_SIGNED_IN } from '@open-send/cli/constants/cli-copy'
import { API_PATHS } from '#api/constants/api-paths'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { closeViews, openedViews } from '#api/testing/browser-views'

const ROOT = join(import.meta.dir, '../../..')
const CLI = join(ROOT, 'packages/cli')
const FOLDER = mkdtempSync(join(tmpdir(), 'cli-page-'))
const ORIGIN = 'https://api.product.test'
const CODE = 'osc_not_for_the_address_bar'

type Answers = { token?: () => Promise<Response>; home?: string }

const issued = async (): Promise<Response> => Response.json({ access_token: 'os_live_kept', token_type: 'bearer' })

const signingIn = async ({ token = issued, home }: Answers = {}) => {
  const out: string[] = []
  const err: string[] = []
  const opened = Promise.withResolvers<string>()
  const ended = runCli(['login', '--api-url', ORIGIN, '--json'], {
    out: (text) => void out.push(text),
    err: (text) => void err.push(text),
    env: {},
    home: home ?? mkdtempSync(join(FOLDER, 'home-')),
    machine: 'test-machine',
    ask: async () => '',
    openUrl: async (url) => {
      const asked = new URL(url).searchParams
      opened.resolve(`${asked.get('redirect_uri')}?state=${asked.get('state')}`)
      return true
    },
    fetch: (async (input: string | URL | Request) => {
      const { pathname } = new URL(input instanceof Request ? input.url : input)
      if (pathname === API_PATHS.DASHBOARD_OAUTH_REGISTER) return Response.json({ client_id: 'cli_1' })
      if (pathname === API_PATHS.DASHBOARD_OAUTH_TOKEN) return token()
      return Response.json({ object: 'account', kind: 'key', workspaces: [{ id: 'ws_1', name: 'Acme', current: true }] })
    }) as typeof fetch,
  })
  return { callback: await opened.promise, ended, out, err }
}

const textOf = async (answer: Promise<Response>) => (await answer).text()

const views = await openedViews('about:blank', FOLDER, { width: 1280, height: 800 })

afterAll(() => closeViews(FOLDER))

describe('the page a sign-in of the command line ends on', () => {
  test('answers the browser once the key is saved, not before', async () => {
    const exchange = Promise.withResolvers<Response>()
    const { callback, ended, out } = await signingIn({ token: () => exchange.promise })
    const page = fetch(`${callback}&code=${CODE}`)
    const early = await Promise.race([page.then(() => 'answered'), Bun.sleep(120).then(() => 'held')])
    expect(early).toBe('held')
    exchange.resolve(await issued())
    const answer = await page
    const html = await answer.text()
    expect(await ended).toBe(CLI_EXITS.OK)
    expect(JSON.parse(out[0]!)).toMatchObject({ workspace: 'Acme', profile: 'default' })
    expect(answer.status).toBe(200)
    expect(html).toContain(`<h1>${CLI_PAGE_SIGNED_IN.heading}</h1>`)
    expect(html).toContain(`<title>Signed in - ${PRODUCT_NAME}</title>`)
  })

  test('says that it did not finish when the key was refused, could not be saved or was not allowed', async () => {
    const refusals: Array<[Answers, string]> = [
      [{ token: async () => Response.json({ error: 'invalid_grant' }, { status: 400 }) }, `&code=${CODE}`],
      [{ token: async () => Promise.reject(new Error('the network is gone')) }, `&code=${CODE}`],
      [{ home: join(FOLDER, 'a-file') }, `&code=${CODE}`],
      [{}, '&error=access_denied'],
    ]
    writeFileSync(join(FOLDER, 'a-file'), '')
    await Promise.all(
      refusals.map(async ([answers, query]) => {
        const { callback, ended } = await signingIn(answers)
        const html = await textOf(fetch(`${callback}${query}`))
        expect(html).toContain(`<h1>${CLI_PAGE_NOT_SIGNED_IN.heading}</h1>`)
        expect(html).not.toContain(CLI_PAGE_SIGNED_IN.heading)
        expect(await ended).not.toBe(CLI_EXITS.OK)
      }),
    )
  })

  test('does not hold the terminal up when the tab was closed meanwhile', async () => {
    const exchange = Promise.withResolvers<Response>()
    const { callback, ended } = await signingIn({ token: () => exchange.promise })
    const tab = new AbortController()
    const page = fetch(`${callback}&code=${CODE}`, { signal: tab.signal }).catch(() => 'closed')
    await Bun.sleep(80)
    tab.abort()
    expect(await page).toBe('closed')
    await Bun.sleep(40)
    const begun = performance.now()
    exchange.resolve(await issued())
    expect(await ended).toBe(CLI_EXITS.OK)
    expect(performance.now() - begun).toBeLessThan(1_500)
  })

  test('repeats nothing of the address, may load nothing and runs its own script only', async () => {
    const { callback, ended } = await signingIn()
    const answer = await fetch(`${callback}&code=${CODE}&note=${encodeURIComponent('<b>hello</b>')}`)
    const html = await answer.text()
    await ended
    expect(html).not.toContain(CODE)
    expect(html).not.toContain('hello')
    const policy = answer.headers.get('content-security-policy')!
    expect(policy).toContain("default-src 'none'")
    expect(policy).toContain("frame-ancestors 'none'")
    expect(policy).not.toContain('unsafe')
    expect(policy).not.toContain('http')
    expect(policy).toMatch(/script-src 'sha256-[\w+/]{43}='/)
    expect(policy).toMatch(/style-src 'sha256-[\w+/]{43}='/)
    expect(answer.headers.get('referrer-policy')).toBe('no-referrer')
    expect(answer.headers.get('cache-control')).toBe('no-store')
    const outside = html.match(/(?:src|href)="(?!data:)[^"]*"/g)
    expect(outside).toBeNull()
  })

  test('names only commands that exist', async () => {
    const steps = [...CLI_PAGE_SIGNED_IN.steps, ...CLI_PAGE_NOT_SIGNED_IN.steps]
    expect(steps.length).toBeGreaterThan(5)
    for (const { command } of steps) {
      const [bin, ...words] = command.split(' ')
      expect(bin).toBe(CLI_BIN)
      const help = await runCli([...words, '--help'], {
        out: () => undefined,
        err: () => undefined,
        env: {},
        home: FOLDER,
      })
      expect([command, help]).toEqual([command, CLI_EXITS.OK])
    }
  })

  test('carries the logo, the colours, the pattern and the typeface of the product as they are now', () => {
    const check = Bun.spawnSync(['bun', '../../packages/app/scripts/cli-page.ts', '--check'], {
      cwd: join(ROOT, 'apps/web'),
    })
    expect(check.stderr.toString()).toBe('')
    expect(check.exitCode).toBe(0)
  })

  test('goes out with the licence of its typeface', () => {
    const { files } = JSON.parse(readFileSync(join(CLI, 'prebuild/package.json'), 'utf8'))
    const { scripts } = JSON.parse(readFileSync(join(CLI, 'package.json'), 'utf8'))
    const licence = 'apps/web/public/brand/OFL.txt'
    expect(files).toContain('OFL.txt')
    expect(scripts['cli:copy']).toContain(`../../${licence}`)
    expect(existsSync(join(ROOT, licence))).toBe(true)
  })
})

describe.skipIf(views.length === 0)('the same page in a browser', () => {
  test('draws its pattern in its own typeface and leaves no code in the address', async () => {
    for (const { name, view } of views) {
      const { callback, ended } = await signingIn()
      await view.navigate(`${callback}&code=${CODE}`)
      expect(await ended).toBe(CLI_EXITS.OK)
      const seen = await view.evaluate<string>(`(async () => {
        await document.fonts.ready
        const canvas = document.querySelector('canvas')
        const paint = () => {
          const { width, height } = canvas
          return width > 0 && canvas.getContext('2d').getImageData(0, 0, width, height).data.some((value) => value > 0)
        }
        const until = performance.now() + 4000
        while (!paint() && performance.now() < until) await new Promise((done) => setTimeout(done, 40))
        return JSON.stringify({
          address: location.pathname + location.search,
          heading: document.querySelector('h1').textContent,
          typeface: [...document.fonts].map((font) => font.status),
          painted: paint(),
          steps: document.querySelectorAll('li code').length,
          sideways: document.documentElement.scrollWidth > innerWidth,
        })
      })()`)
      expect([name, JSON.parse(seen)]).toEqual([
        name,
        {
          address: '/callback',
          heading: CLI_PAGE_SIGNED_IN.heading,
          typeface: ['loaded'],
          painted: true,
          steps: CLI_PAGE_SIGNED_IN.steps.length,
          sideways: false,
        },
      ])
    }
  })
})
