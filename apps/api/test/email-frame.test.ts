import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { closeViews, openedViews } from '#api/testing/browser-views'

const FRAME_FILE = join(import.meta.dir, '../../../packages/ui/lib/email-body-frame.ts')
const FAR = 'https://mail-1.attacker.test'
const PICTURE = 'https://files.product.test/v1/inline/logo?part=1&size=2'
const DROPPED = ['link', 'template', 'iframe', 'script', 'set', 'animate', 'base', 'object']

const inShadow = (inner: string) =>
  `<p>Hello</p><div><template shadowrootmode="open">${inner}</template></div>`

const afterSecondReading = (inner: string) =>
  `<p>Hello</p><form><math><mtext></form><form><mglyph><style></math>${inner}</style></form>`

const HOSTILE = {
  'a shadow root with a prerender': inShadow(`<link rel="prerender" href="${FAR}/seen">`),
  'a shadow root with a link': inShadow(`<a href="${FAR}/page">Open</a>`),
  'a template in a drawing': `<p>Hello</p><svg><template><link rel="preconnect" href="${FAR}"></template></svg>`,
  'a link only a second reading finds': afterSecondReading(
    `<link rel="preconnect" href="${FAR}">`,
  ),
  'a frame only a second reading finds': afterSecondReading(
    `<iframe src="${FAR}/page"></iframe>`,
  ),
  'a policy pushed out of the head': `<p>Hello</p><form name="head"></form><img src="${FAR}/open.gif">`,
  'a page named by a form': `<form name="documentElement"><p>Hello</p><img src="${FAR}/open.gif"></form>`,
  'a form that hides its attributes': `<form action="${FAR}/form" onsubmit="1"><input name="attributes"><p>Hello</p></form>`,
  'a form that hides its methods': `<form action="${FAR}/form"><input name="removeAttribute"><p>Hello</p></form>`,
  'a form that hides how it is read': `<form style="color:red" media="print"><input name="getAttribute"><p>Hello</p></form>`,
  'a picture named like a method': '<img name="querySelectorAll"><p>Hello</p>',
  'a picture named like the maker': '<img name="createElement"><p>Hello</p>',
  'a drawing that sets its link': `<p>Hello</p><svg><a><set attributeName="href" to="${FAR}/page"/><rect width="9" height="9"/></a></svg>`,
  'a drawing that moves its link': `<p>Hello</p><svg><a><animate attributeName="href" values="${FAR}/page"/><rect width="9" height="9"/></a></svg>`,
  'a drawing that brings its own page': `<p>Hello</p><svg><use href="data:image/svg+xml,<svg id='x' xmlns='http://www.w3.org/2000/svg'><a href='${FAR}/page'><rect width='9' height='9'/></a></svg>#x"/></svg>`,
}

const PROBE = `
  import { fittedFrameHeight, lockedEmailDocument } from ${JSON.stringify(FRAME_FILE)}
  const everything = (root) => [...root.querySelectorAll('*')].flatMap((element) =>
    element.shadowRoot ? [element, ...everything(element.shadowRoot)] : [element])
  const shown = (page) => new Promise((resolve) => {
    const frame = document.createElement('iframe')
    frame.setAttribute('sandbox', 'allow-same-origin')
    frame.onload = () => {
      const root = Document.prototype.querySelector.call(frame.contentDocument, 'html')
      const all = [root, ...everything(root)]
      const names = (element) => Element.prototype.getAttributeNames.call(element)
      const value = (element, name) => Element.prototype.getAttribute.call(element, name)
      const first = root.querySelector('head').firstElementChild
      resolve({
        first: first?.getAttribute('http-equiv') ?? null,
        policy: first?.getAttribute('content') ?? null,
        tags: [...new Set(all.map((element) => element.localName))].filter((name) => typeof name === 'string'),
        shadows: all.filter((element) => element.shadowRoot).length,
        metas: root.querySelectorAll('meta').length,
        addresses: all.flatMap((element) => names(element)
          .filter((name) => !['title', 'content', 'xmlns'].includes(name))
          .map((name) => value(element, name))
          .filter((text) => /https?:/i.test(text))),
        handlers: all.flatMap((element) => names(element).filter((name) => name.startsWith('on'))),
        text: root.querySelector('body').textContent,
        body: root.querySelector('body').innerHTML,
        styles: [...root.querySelectorAll('style')].map((style) => style.textContent),
        height: fittedFrameHeight(frame),
        least: fittedFrameHeight(frame, 0),
      })
      frame.remove()
    }
    frame.srcdoc = page
    document.body.append(frame)
  })
  globalThis.lockAndShow = async ({ html, scheme, pictures }) => {
    try {
      const images = pictures ? (source) => pictures[source] ?? null : undefined
      const page = lockedEmailDocument(html, scheme, images)
      return JSON.stringify(page ? await shown(page) : { empty: true })
    } catch (error) {
      return JSON.stringify({ threw: String(error) })
    }
  }
`

const folder = await mkdtemp(join(tmpdir(), 'email-frame-'))

const pageWithProbe = async (): Promise<string> => {
  const entry = join(folder, 'probe.ts')
  const page = join(folder, 'page.html')
  await Bun.write(entry, PROBE)
  const built = await Bun.build({
    entrypoints: [entry],
    target: 'browser',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const code = (await built.outputs[0]!.text()).replaceAll('</script', '<\\/script')
  await Bun.write(page, `<!doctype html><body><script>${code}</script></body>`)
  return page
}

const engines = await openedViews(`file://${await pageWithProbe()}`, folder, { width: 800, height: 600 })

const drawn = async (
  view: Bun.WebView,
  html: string,
  scheme?: string,
  pictures?: Record<string, string>,
) =>
  JSON.parse(
    await view.evaluate<string>(`lockAndShow(${JSON.stringify({ html, scheme, pictures })})`),
  )

const problemsOf = (seen: Record<string, any>): string[] => {
  if (seen.threw) return [`threw ${seen.threw}`]
  if (seen.empty) return ['shows nothing']
  return [
    seen.first === 'Content-Security-Policy' ? '' : 'the policy is not first',
    seen.metas === 1 ? '' : `holds ${seen.metas} metas`,
    seen.shadows === 0 ? '' : 'holds a shadow root',
    seen.addresses.length === 0 ? '' : `leads to ${seen.addresses.join(' ')}`,
    seen.handlers.length === 0 ? '' : `listens with ${seen.handlers.join(' ')}`,
    ...DROPPED.filter((tag) => seen.tags.includes(tag)).map((tag) => `holds a ${tag}`),
    seen.text.includes('Hello') ? '' : 'lost its text',
    Number.isFinite(seen.height) ? '' : 'has no height',
  ].filter(Boolean)
}

afterAll(() => closeViews(folder))

describe.skipIf(engines.length === 0)('the frame an email is drawn in', () => {
  test('a hostile email reaches nobody, whatever it hides behind', async () => {
    const found: string[] = []
    for (const { name, view } of engines) {
      for (const [trick, html] of Object.entries(HOSTILE)) {
        for (const scheme of [undefined, 'light', 'dark']) {
          const problems = problemsOf(await drawn(view, html, scheme))
          if (problems.length > 0) {
            found.push(`${name}, ${trick} (${scheme}): ${problems.join(', ')}`)
          }
        }
      }
    }
    expect(found).toEqual([])
  })

  test('an ordinary email keeps its text, its table and its styles', async () => {
    for (const { view } of engines) {
      const seen = await drawn(
        view,
        `<html><head><style>p{color:red}</style></head><body bgcolor="#fafafa"><table width="100%"><tr><td><p style="margin:0">Hello <a href="${FAR}/a">there</a></p></td></tr></table><svg><image href="data:image/gif;base64,R0lGODlhAQABAAAAACw="/></svg></body></html>`,
      )
      expect(problemsOf(seen)).toEqual([])
      expect(seen.styles.at(-1)).toBe('p{color:red}')
      expect(seen.body).toContain('<table width="100%"><tbody><tr><td><p style="margin:0">Hello ')
      expect(seen.body).toContain(`<a title="${FAR}/a" data-link="">there</a>`)
      expect(seen.body).toContain('href="data:image/gif;base64,R0lGODlhAQABAAAAACw="')
    }
  })

  test('a picture that came with the email is drawn from the address it was given', async () => {
    for (const { view } of engines) {
      const seen = await drawn(
        view,
        `<p>Hello</p><img src="cid:logo"><img src="cid:other"><img src="${FAR}/open.gif">`,
        undefined,
        { 'cid:logo': PICTURE },
      )
      expect(seen.addresses).toEqual([PICTURE])
      expect(seen.policy).toContain(`img-src data: ${PICTURE};`)
    }
  })

  test('an email that starts with empty lines keeps them, and is shown', async () => {
    for (const { view } of engines) {
      const seen = await drawn(view, `<pre>${'\n'.repeat(12)}Hello</pre>`)
      expect(problemsOf(seen)).toEqual([])
      expect(seen.text).toBe(`${'\n'.repeat(11)}Hello`)
    }
  })

  test('an email of the longest length is shown at once, whatever its styles repeat', async () => {
    for (const { view } of engines) {
      const started = performance.now()
      const seen = await drawn(view, `<style>${'color-scheme:'.repeat(20_000)}</style><p>Hello</p>`)
      expect(performance.now() - started).toBeLessThan(3000)
      expect(problemsOf(seen)).toEqual([])
      expect(seen.text).toBe('Hello')
    }
  })

  test('the frame is as high as its email, between the least it is given and the most it may take', async () => {
    for (const { view } of engines) {
      const short = await drawn(view, '<p style="margin:0">Hello</p>')
      expect(short.height).toBe(160)
      expect(short.least).toBeGreaterThan(10)
      expect(short.least).toBeLessThan(100)

      const tall = await drawn(view, '<div style="height:400px">Hello</div>')
      expect(tall.height).toBeGreaterThanOrEqual(400)
      expect(tall.height).toBeLessThan(480)
      expect(tall.least).toBe(tall.height)

      const endless = await drawn(view, '<div style="height:5000px">Hello</div>')
      expect([endless.height, endless.least]).toEqual([960, 960])
    }
  })

  test('an email that reads differently each time is not shown at all', async () => {
    for (const { view } of engines) {
      expect(await drawn(view, '<p>Hello</p><plaintext>')).toEqual({ empty: true })
    }
  })
})
