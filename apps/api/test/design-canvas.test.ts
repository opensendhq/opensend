import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const APP_FOLDER = join(import.meta.dir, '../../../packages/app')
const PAINT_FILE = join(APP_FOLDER, 'lib/dashboard-design-canvas-paint.ts')
const PIXEL = Buffer.from('R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', 'base64')

const asked: string[] = []
const far = Bun.serve({
  hostname: '127.0.0.1',
  port: 0,
  fetch: (request) => {
    asked.push(new URL(request.url).pathname)
    return new Response(PIXEL, { headers: { 'content-type': 'image/gif', 'access-control-allow-origin': '*' } })
  },
})
const FAR = `http://127.0.0.1:${far.port}`

const kept: string[] = []
const folder = await mkdtemp(join(tmpdir(), 'design-canvas-'))
const own = Bun.serve({
  hostname: '127.0.0.1',
  port: 0,
  fetch: (request) => {
    const { pathname } = new URL(request.url)
    if (pathname === '/page') return new Response(Bun.file(join(folder, 'page.html')))
    kept.push(pathname)
    return new Response(PIXEL, { headers: { 'content-type': 'image/gif' } })
  },
})
const OWN = `http://127.0.0.1:${own.port}`

const PROBE = `
  import { designCanvasPaint } from ${JSON.stringify(PAINT_FILE)}
  globalThis.painted = async (raw, whole) => {
    document.querySelector('main')?.remove()
    const host = document.createElement('main')
    document.body.append(host)
    const root = host.attachShadow({ mode: 'open' })
    const block = { id: 'b1', kind: 'html', text: raw, children: [] }
    const drawn = whole ? [] : [block]
    const html = '<!doctype html><html><head></head><body>' +
      (whole ? raw : '<div data-block="b1" data-raw="">' + raw + '</div>') + '</body></html>'
    designCanvasPaint(root, html, { body: drawn, selectedId: null, onSelect() {}, onChange() {}, html, scheme: 'light', drawn })
    await new Promise((resolve) => setTimeout(resolve, 60))
    return JSON.stringify({
      text: root.textContent.includes('Hello'),
      styles: [...root.querySelectorAll('[style]')].map((element) => element.getAttribute('style')),
      color: getComputedStyle(root.querySelector('.a') ?? host).color,
    })
  }
  globalThis.shownPlainly = async (raw) => {
    const box = document.createElement('div')
    box.innerHTML = raw
    document.body.append(box)
    await new Promise((resolve) => setTimeout(resolve, 200))
    box.remove()
    return true
  }
`

await Bun.write(join(folder, 'probe.ts'), PROBE)
const built = await Bun.build({
  entrypoints: [join(folder, 'probe.ts')],
  target: 'browser',
  format: 'iife',
  define: {
    'import.meta.env': JSON.stringify({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_BACKEND_URL: OWN }),
    'process.env.NODE_ENV': '"production"',
  },
  loader: { '.css': 'text', '.svg': 'text', '.png': 'text', '.woff2': 'text' },
})
const code = (await built.outputs[0]!.text()).replaceAll('</script', '<\\/script')
await Bun.write(
  join(folder, 'page.html'),
  `<!doctype html><meta charset="utf-8"><body><script>${code}</script></body>`,
)

const openedView = async (name: string, backend: Bun.WebView.ConstructorOptions['backend']) => {
  try {
    const view = new Bun.WebView({ width: 800, height: 600, backend })
    await view.navigate(`${OWN}/page`)
    return { name, view }
  } catch {
    return null
  }
}

const engines = (
  await Promise.all([
    openedView('WebKit', 'webkit'),
    openedView('Chrome', { type: 'chrome', url: false }),
  ])
).filter((engine) => engine !== null)

const inDrawing = (inner: string) => `<svg width="20" height="20">${inner}</svg>`
const inSheet = (css: string) => `<style>${css}</style><p class="a">x</p>`
const inStyle = (css: string) => `<p class="a" style="${css.replaceAll('"', '&quot;')}">x</p>`

const FAR_FILES: Record<string, string> = {
  'a drawing with a picture': inDrawing(`<image href="${FAR}/image" width="9" height="9"/>`),
  'a drawing with a picture, the older way': inDrawing(`<image xlink:href="${FAR}/image" width="9" height="9"/>`),
  'a drawing that uses another': inDrawing(`<use href="${FAR}/use.svg#x"/>`),
  'a filter with a picture': inDrawing(`<filter id="f"><feImage href="${FAR}/filter"/></filter><rect filter="url(#f)" width="9" height="9"/>`),
  'a drawing painted from an address': inDrawing(`<rect width="9" height="9" mask="url(${FAR}/m#a)" clip-path="url(${FAR}/c#a)" filter="url(${FAR}/f#a)" cursor="url(${FAR}/u),auto" fill="url(${FAR}/p#a)"/>`),
  'a drawing that moves to an address': inDrawing(`<rect width="9" height="9"><set attributeName="filter" to="url(${FAR}/f#a)"/><animate attributeName="mask" values="none;url(${FAR}/m#a)" dur="1s"/></rect>`),
  'a quote in the address': inSheet(`.a{background:url("${FAR}/quo'te")}`),
  'a bracket in the address': inSheet(`.a{background:url("${FAR}/br)acket")}`),
  'a set of pictures': inSheet(`.a{background:image-set("${FAR}/set" 1x)}`),
  'a set of pictures by its older name': inSheet(`.a{background:-webkit-image-set(url("${FAR}/set") 1x)}`),
  'a rule inside a rule': inSheet(`@supports (display:grid){.a{background:url("${FAR}/sup'p")}}.a{&:hover,&{background:image-set("${FAR}/nest" 1x)}}`),
  'a value kept for later': inSheet(`.a{--b:"${FAR}/later";background:image-set(var(--b) 1x)}`),
  'a font whose address has a quote': `<style>@font-face{font-family:zz;src:url("${FAR}/font'q")}.a{font-family:zz}</style><p class="a">x</p>`,
  'a style with a quote in the address': inStyle(`background:url("${FAR}/quo'te")`),
  'a style with a spelled out name': inStyle(`background:u\\72l(${FAR}/spelled)`),
  'a style with a spelled out name and a blank': inStyle(`background:\\75 rl(${FAR}/spelled)`),
  'a style with a set of pictures': inStyle(`background:image-set("${FAR}/set" 1x)`),
  'a style behind a string': inStyle(`--a:'url(' data:;background:url("${FAR}/behind");--b:')'`),
  'a style behind a broken string': inStyle(`--a:"\f;background:url('${FAR}/broken');--b:"`),
  'a style behind a string over two lines': inStyle(`--a:"\\\r\n";background:url('${FAR}/lines');--b:""`),
  'a style behind a comment': inStyle(`--a:/*"*/1;background:url('${FAR}/comment');--b:/*"*/1`),
  'a condition with a bracket in a string': inSheet(`@supports (color:red) or (content:"{"){.z{--p:") { .a{background:url(${FAR}/cond)} } .q{--r:";}}`),
  'a container with a bracket in a string': inSheet(`@container (min-width:1px) or style(--x:"{"){.z{--p:") { .a{background:url(${FAR}/box)} } .q{--r:";}}`),
  'a condition with a bare bracket': inSheet(`@supports (color:red) or (--x:{){.z{--p:")) { .a{background:url(${FAR}/bare)} } .q{--r:";}}`),
  'a query with a bracket in a string': inSheet(`@media all and (--x:"{"){.z{--p:") { .a{background:url(${FAR}/query)} } .q{--r:";}}`),
  'a layer inside a condition': inSheet(`@supports (display:grid){@layer x{.a{background:url(${FAR}/layer)}}}`),
  'an address without its slashes': inStyle(`background:url(http:127.0.0.1:${far.port}/slashes)`),
}

afterAll(async () => {
  engines.forEach(({ view }) => view.close())
  far.stop(true)
  own.stop(true)
  await rm(folder, { recursive: true, force: true })
})

const painted = async (view: Bun.WebView, raw: string, whole = false) =>
  JSON.parse(await view.evaluate<string>(`painted(${JSON.stringify(raw)}, ${whole})`))

describe.skipIf(engines.length === 0)('the canvas of the email editor', () => {
  test('asks nobody but us for a file, however its address is written', async () => {
    for (const { name, view } of engines) {
      for (const [shape, raw] of Object.entries(FAR_FILES)) {
        for (const whole of [false, true]) {
          asked.length = 0
          const { text } = await painted(view, `<p>Hello</p>${raw}`, whole)
          expect({ name, shape, whole, text, asked: [...asked] }).toEqual({ name, shape, whole, text: true, asked: [] })
        }
      }
      asked.length = 0
      await view.evaluate(`shownPlainly(${JSON.stringify(FAR_FILES['a style with a quote in the address'])})`)
      expect(asked).toEqual(["/quo'te"])
    }
  }, 30_000)

  test('draws an email whose fields are named like what the editor reads', async () => {
    const names = ['tagName', 'body', 'head', 'querySelectorAll', 'getAttributeNames', 'attributes', 'childNodes', 'replaceWith', 'createElement', 'parentElement', 'style', 'remove']
    const fields = names.map((name) => `<input name="${name}"><input id="${name}">`).join('')
    const hostile = [
      `<form class="a" style="padding:3px">${fields}<p>Hello</p></form>`,
      `${names.map((name) => `<form name="${name}">${fields}</form><img name="${name}"><object id="${name}"></object><embed name="${name}">`).join('')}<p>Hello</p>`,
    ]
    for (const { name, view } of engines) {
      for (const raw of hostile) {
        for (const whole of [false, true]) {
          asked.length = 0
          const { text } = await painted(view, `${raw}<img src="${FAR}/after">`, whole)
          expect({ name, whole, text, asked: [...asked] }).toEqual({ name, whole, text: true, asked: [] })
        }
      }
    }
  }, 30_000)

  test('keeps the rules of a sheet that sit under a plain condition', async () => {
    for (const { view } of engines) {
      const shapes = ['@supports (display:grid)', '@layer base', '@container (min-width: 1px)', '@media all', '@media (min-width: 1px)', '@supports (display:grid) and (not (display:inline-grid2))']
      for (const shape of shapes) {
        const seen = await painted(view, `<p>Hello</p>${inSheet(`${shape}{.a{color:rgb(1, 2, 3)}}`)}`)
        expect([shape, seen.color]).toEqual([shape, 'rgb(1, 2, 3)'])
      }
    }
  }, 30_000)

  test('still draws our own copies, what is written in the email itself, and every other style', async () => {
    const drawing = `<svg width="20" height="20"><linearGradient id="g"/><rect fill="url(#g)" width="9" height="9"/><image href="data:image/gif;base64,${PIXEL.toString('base64')}"/></svg>`
    for (const { view } of engines) {
      kept.length = 0
      const seen = await painted(
        view,
        `<p>Hello</p><img src="${OWN}/v1/files/one.gif">${inSheet(`.a{color:rgb(1, 2, 3);background:url("${OWN}/v1/files/two.gif")}.sm\\:b{color:red}`)}${drawing}<p style="background:url('${OWN}/v1/files/three.gif');padding:4px">x</p><p style="padding:5px;background-image:image-set('${FAR}/set' 1x);color:red">x</p>`,
      )
      expect([...new Set(kept)].filter((path) => path.startsWith('/v1/')).sort()).toEqual(['/v1/files/one.gif', '/v1/files/three.gif', '/v1/files/two.gif'])
      expect(seen.color).toBe('rgb(1, 2, 3)')
      expect(seen.styles).toContain(`background:url('${OWN}/v1/files/three.gif');padding:4px`)
      const without = seen.styles.find((style: string) => style.includes('5px'))
      expect(without).toContain('color: red')
      expect(without).not.toContain('image-set')
    }
  })
})
