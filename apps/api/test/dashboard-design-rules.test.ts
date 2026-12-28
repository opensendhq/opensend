import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_DESIGN_CLASS_MAX,
  DASHBOARD_DESIGN_CSS_MAX,
  DASHBOARD_DESIGN_DARK_MEDIA,
  DASHBOARD_DESIGN_DARK_PROPERTIES,
  DASHBOARD_DESIGN_HTML_MAX,
  DASHBOARD_DESIGN_IMAGE_PLACEHOLDER,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_PHONE_BREAKPOINT,
  DASHBOARD_DESIGN_PHONE_MEDIA,
  DASHBOARD_DESIGN_PHONE_PROPERTIES,
  DASHBOARD_DESIGN_RAW_MARK,
  DASHBOARD_DESIGN_RULE_PREFIX,
  DASHBOARD_DESIGN_TEXT_MAX,
} from '#api/constants/dashboard-design'
import { fillPath } from '#api/constants/paths'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { designInput, designWithIds } from '#api/lib/dashboard/design-schemas'
import { memoryFiles } from '#api/lib/dashboard/files'
import { copyDueImages } from '#api/lib/dashboard/image-rows'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeImages } from '#api/testing/fake-images'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardOutgoing,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'

const STORES = ['memory', 'd1']
const ORIGIN = 'http://localhost'
const API = 'https://api.opensend.test'
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const WS = 'ws_demo'
const START = Date.UTC(2026, 10, 29, 12)
const LOGO = 'https://cdn.example.com/logo.png'
const HERO = 'https://cdn.example.com/hero.png?w=600&h=400'
const SENDER = 'Acme <hello@mail.example.com>'
const HIDDEN = 'display:none!important;max-height:0!important;overflow:hidden!important;mso-hide:all!important'
const SHOWN = 'max-height:none!important;overflow:visible!important'
const PHONE = '@media (max-width: 600px)'
const DARK = '@media (prefers-color-scheme: dark)'
const BODY_RULE = '.r-body,.r-body>table>tbody>tr>td'
const BODY_CELL = '<table border="0" width="100%" cellPadding="0" cellSpacing="0" role="presentation" align="center"><tbody><tr><td'
const BODY_END = '</td></tr></tbody></table></body>'
const SCHEME_METAS =
  '<meta name="color-scheme" content="light dark"/><meta name="supported-color-schemes" content="light dark"/>'

const worldWith = (kind: string, override: Partial<DashboardPorts> = {}) => {
  const store =
    kind === 'd1' ? d1DashboardStore(sqliteD1(), () => demoSeed(START)) : memoryDashboardStore(demoSeed(START))
  const images = fakeImages()
  const handed: DashboardOutgoing[] = []
  const took = (letter: DashboardOutgoing) => {
    handed.push(letter)
    return { accepted: true, detail: '', providerId: `sent_${handed.length}` }
  }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    lookup: async () => [],
    now: () => START,
    download: images.download,
    files: memoryFiles(),
    apiUrl: API,
    deliver: async (letter) => took(letter),
    deliverMany: async (batch) => batch.map(took),
    ...override,
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      DEMO,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const sources = async () =>
    (await store.list('images', { workspaceId: WS, limit: 1000, offset: 0, oldestFirst: true })).rows
      .map((row) => row.source)
      .sort()
  return { store, ports, images, handed, call, sources }
}

const compiled = (raw: unknown, marks = false) =>
  compileDesign(designWithIds(designInput.parse(raw)), { marks })

const headOf = (html: string): string => html.slice(html.indexOf('<head>'), html.indexOf('</head>') + '</head>'.length)

const sheetsOf = (html: string): string[] =>
  [...headOf(html).matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1] ?? '')

describe('the names the editor builds on', () => {
  test('are the ones the contract fixed', () => {
    expect(DASHBOARD_DESIGN_KINDS.HTML).toBe('Html')
    expect(DASHBOARD_DESIGN_RAW_MARK).toBe('data-raw')
    expect(DASHBOARD_DESIGN_RULE_PREFIX).toBe('r-')
    expect(DASHBOARD_DESIGN_PHONE_BREAKPOINT).toBe(600)
    expect(DASHBOARD_DESIGN_PHONE_MEDIA).toBe(PHONE)
    expect(DASHBOARD_DESIGN_DARK_MEDIA).toBe(DARK)
    expect(DASHBOARD_DESIGN_HTML_MAX).toBe(60_000)
    expect(DASHBOARD_DESIGN_CSS_MAX).toBe(20_000)
    expect(DASHBOARD_DESIGN_CLASS_MAX).toBe(200)
    expect(DASHBOARD_DESIGN_TEXT_MAX).toBe(20_000)
    expect(DASHBOARD_DESIGN_PHONE_PROPERTIES).toEqual([
      'fontSize',
      'lineHeight',
      'textAlign',
      'padding',
      'paddingTop',
      'paddingRight',
      'paddingBottom',
      'paddingLeft',
      'margin',
      'marginTop',
      'marginRight',
      'marginBottom',
      'marginLeft',
      'width',
      'maxWidth',
      'height',
    ])
    expect(DASHBOARD_DESIGN_DARK_PROPERTIES).toEqual(['color', 'backgroundColor', 'borderColor'])
  })
})

describe.each(STORES)('what a design refuses in its new fields, on the %s store', (kind) => {
  const refusedBy = async (body: unknown[], extra: Record<string, unknown> = {}) => {
    const { call } = worldWith(kind)
    const answer = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: `Bad ${Math.random()}`,
      design: { body, ...extra },
    })
    expect([answer.status, answer.body.error?.code]).toEqual([422, 'validation_error'])
    return answer.body.error.message as string
  }
  const taken = async (body: unknown[], extra: Record<string, unknown> = {}) => {
    const { call } = worldWith(kind)
    const answer = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: `Good ${Math.random()}`,
      design: { body, ...extra },
    })
    expect([answer.status, answer.body.error?.message]).toEqual([200, undefined])
    return answer.body.design
  }

  test('custom code needs its HTML, holds 60,000 characters and stands where a Text block stands', async () => {
    expect(await refusedBy([{ kind: 'Html' }])).toBe('design.body.0.text: A Html block needs text.')
    expect(await refusedBy([{ kind: 'Html', text: 'x'.repeat(60_001) }])).toBe(
      'design.body.0.text takes at most 60000 characters.',
    )
    expect(await refusedBy([{ kind: 'Html', text: `<p>a${String.fromCharCode(0)}b</p>` }])).toBe(
      'design.body.0.text: A null byte cannot be stored. Paste the text again without it.',
    )
    expect(await refusedBy([{ kind: 'Html', text: '<p>x</p>', children: [] }])).toBe(
      'design.body.0.children: A Html block does not take children.',
    )
    expect(await refusedBy([{ kind: 'Html', text: '<p>x</p>', href: 'https://example.com' }])).toBe(
      'design.body.0.href: A Html block does not take href.',
    )
    expect(await refusedBy([{ kind: 'Row', children: [{ kind: 'Html', text: '<p>x</p>' }] }])).toBe(
      'design.body.0.children.0: A Row takes Column blocks only. Put this block inside a Column.',
    )
    expect(await refusedBy([{ kind: 'Text', text: 'x'.repeat(20_001) }])).toBe(
      'design.body.0.text takes at most 20000 characters.',
    )
    expect(await refusedBy([{ kind: 'Section', children: [{ kind: 'Markdown', text: 'x'.repeat(60_000) }] }])).toBe(
      'design.body.0.children.0.text takes at most 20000 characters.',
    )
    const held = await taken([
      { kind: 'Html', text: 'x'.repeat(60_000) },
      { kind: 'Text', text: 'y'.repeat(20_000) },
      {
        kind: 'Row',
        children: [{ kind: 'Column', children: [{ kind: 'Html', text: '<b>In a column</b>' }] }],
      },
      { kind: 'Section', children: [{ kind: 'Container', children: [{ kind: 'Html', text: '' }] }] },
    ])
    expect(held.body[0]).toEqual({ kind: 'Html', id: 'b0', text: 'x'.repeat(60_000) })
    expect(held.body[2].children[0].children[0]).toEqual({ kind: 'Html', id: 'b2-0-0', text: '<b>In a column</b>' })
  })

  test('a class is names with single spaces, 200 characters at most, and never one of the generated ones', async () => {
    const worded = 'A class is one name, or several with one space between them, such as hero or hero wide.'
    const classed = (className: unknown) => refusedBy([{ kind: 'Text', text: 'x', className }])
    expect(await classed('two  spaces')).toContain(`design.body.0.className: ${worded}`)
    expect(await classed('9lives')).toContain(`design.body.0.className: ${worded}`)
    expect(await classed('hero.wide')).toContain(`design.body.0.className: ${worded}`)
    expect(await classed('hero"onload="x')).toContain(`design.body.0.className: ${worded}`)
    expect(await classed('')).toContain(`design.body.0.className: ${worded}`)
    expect(await classed('   ')).toContain(`design.body.0.className: ${worded}`)
    expect(await classed('r-b0')).toBe(
      'design.body.0.className: r-b0 starts with r-, which is how the classes made for the phone and dark mode rules start. Give it another name.',
    )
    expect(await classed('hero r-page')).toContain('design.body.0.className: r-page starts with r-')
    expect(await classed('a'.repeat(201))).toBe('design.body.0.className takes at most 200 characters.')
    expect(await classed(5)).toBe('design.body.0.className has to be text, not a number.')
    const held = await taken([
      { kind: 'Text', text: 'x', className: ' hero wide ' },
      { kind: 'Text', text: 'x', className: '_a-1 B_2 rr-x' },
      { kind: 'Text', text: 'x', className: 'a'.repeat(200) },
    ])
    expect(held.body.map((block: any) => block.className)).toEqual(['hero wide', '_a-1 B_2 rr-x', 'a'.repeat(200)])
  })

  test('only names a device, and stack belongs to a Row', async () => {
    expect(await refusedBy([{ kind: 'Text', text: 'x', only: 'tablet' }])).toBe(
      'design.body.0.only has to be one of: desktop, phone.',
    )
    expect(await refusedBy([{ kind: 'Section', stack: true, children: [] }])).toBe(
      'design.body.0.stack: A Section block does not take stack.',
    )
    expect(await refusedBy([{ kind: 'Text', text: 'x', stack: false }])).toBe(
      'design.body.0.stack: A Text block does not take stack.',
    )
    expect(await refusedBy([{ kind: 'Row', children: [{ kind: 'Column', stack: true }] }])).toBe(
      'design.body.0.children.0.stack: A Column block does not take stack.',
    )
    expect(await refusedBy([{ kind: 'Row', stack: 'yes' }])).toBe(
      'design.body.0.stack has to be true or false, not text.',
    )
    const held = await taken([
      { kind: 'Row', stack: true, children: [{ kind: 'Column', only: 'phone' }] },
      { kind: 'Row', stack: false },
      { kind: 'Html', text: '<p>x</p>', only: 'desktop' },
    ])
    expect(held.body).toEqual([
      { kind: 'Row', id: 'b0', stack: true, children: [{ kind: 'Column', id: 'b0-0', only: 'phone', children: [] }] },
      { kind: 'Row', id: 'b1', stack: false, children: [] },
      { kind: 'Html', id: 'b2', only: 'desktop', text: '<p>x</p>' },
    ])
  })

  test('a phone style takes sixteen properties, with the values a style takes', async () => {
    const phone = (given: unknown) => refusedBy([{ kind: 'Text', text: 'x', phone: given }])
    const list = DASHBOARD_DESIGN_PHONE_PROPERTIES.join(', ')
    expect(await phone({ fontWeight: 'bold' })).toBe(
      `design.body.0.phone.fontWeight: fontWeight cannot be set for phones. It takes: ${list}.`,
    )
    expect(await phone({ color: '#ffffff' })).toContain('design.body.0.phone.color: color cannot be set for phones.')
    expect(await phone({ display: 'none' })).toContain('design.body.0.phone.display: display cannot be set for phones.')
    expect(await phone({ 'min-width': '10px' })).toContain('design.body.0.phone.min-width: min-width cannot be set')
    expect(await phone({ constructor: '1px' })).toContain('design.body.0.phone.constructor: constructor cannot be set')
    expect(await phone({ fontSize: 'big' })).toBe('design.body.0.phone.fontSize: big is not a value fontSize takes.')
    expect(await phone({ textAlign: 5 })).toBe('design.body.0.phone.textAlign: 5 is not a value textAlign takes.')
    expect(await phone({ padding: '12px;color:red' })).toBe(
      'design.body.0.phone.padding: 12px;color:red is not a value padding takes.',
    )
    expect(await phone({ width: 'calc(100% - 1px)' })).toContain('is not a value width takes.')
    expect(await phone({ maxWidth: '100%}body{display:none' })).toContain('is not a value maxWidth takes.')
    expect(await phone('big')).toBe('design.body.0.phone has to be an object, not text.')
    const every = {
      fontSize: 14,
      lineHeight: 1.4,
      textAlign: 'center',
      padding: '8px 12px',
      paddingTop: '1px',
      paddingRight: 2,
      paddingBottom: '3%',
      paddingLeft: '0',
      margin: '0 auto',
      marginTop: '-4px',
      marginRight: 'auto',
      marginBottom: 0,
      marginLeft: '1em',
      width: '100%',
      maxWidth: '320px',
      height: 'auto',
    }
    expect(Object.keys(every)).toEqual(DASHBOARD_DESIGN_PHONE_PROPERTIES)
    const held = await taken([
      { kind: 'Text', text: 'x', phone: every },
      { kind: 'Text', text: 'x', phone: { 'font-size': ' 14px ', 'max-width': '50%' } },
      { kind: 'Text', text: 'x', phone: {} },
    ])
    expect(held.body[0].phone).toEqual(every)
    expect(held.body[1].phone).toEqual({ fontSize: '14px', maxWidth: '50%' })
    expect(held.body[2].phone).toEqual({})
  })

  test('dark colours are three, on a block and on the page', async () => {
    const dark = (given: unknown) => refusedBy([{ kind: 'Text', text: 'x', dark: given }])
    expect(await dark({ fontSize: '14px' })).toBe(
      'design.body.0.dark.fontSize: fontSize cannot be set for dark mode. It takes: color, backgroundColor, borderColor.',
    )
    expect(await dark({ background: '#000000' })).toContain('design.body.0.dark.background: background cannot be set')
    expect(await dark({ color: 'url(javascript:1)' })).toBe(
      'design.body.0.dark.color: url(javascript:1) is not a value color takes.',
    )
    expect(await dark({ color: 5 })).toBe('design.body.0.dark.color: 5 is not a value color takes.')
    expect(await dark({ borderColor: '#fff;display:none' })).toContain('is not a value borderColor takes.')
    expect(await refusedBy([], { dark: { padding: '4px' } })).toContain(
      'design.dark.padding: padding cannot be set for dark mode.',
    )
    expect(await refusedBy([], { dark: { color: 'red}' } })).toBe('design.dark.color: red} is not a value color takes.')
    const held = await taken(
      [{ kind: 'Hr', dark: { color: '#fff', 'background-color': 'rgb(0, 0, 0)', borderColor: ' transparent ' } }],
      { dark: { 'background-color': '#000000', color: 'white' } },
    )
    expect(held.dark).toEqual({ backgroundColor: '#000000', color: 'white' })
    expect(held.body[0].dark).toEqual({ color: '#fff', backgroundColor: 'rgb(0, 0, 0)', borderColor: 'transparent' })
    expect(Object.keys(held)).toEqual(['dark', 'body'])
  })

  test('the CSS of a design holds 20,000 characters and nothing that leaves the style or loads from elsewhere', async () => {
    const css = (given: unknown) => refusedBy([], { css: given })
    const banned = (found: string) => `design.css: The CSS of an email cannot hold ${found}. Take it out.`
    expect(await css('.a{color:red}</style><script>alert(1)</script>')).toBe(banned('</style'))
    expect(await css('.a{color:red}</STYLE >')).toBe(banned('</style'))
    expect(await css('@import url(https://example.com/a.css);')).toBe(banned('@import'))
    expect(await css('@IMPORT "https://example.com/a.css";')).toBe(banned('@import'))
    expect(await css('.a{width:expression(document.body.clientWidth)}')).toBe(banned('expression('))
    expect(await css('.a{background:url(JavaScript:alert(1))}')).toBe(banned('javascript:'))
    expect(await css('.a{behavior:url(a.htc)}')).toBe(banned('behavior:'))
    expect(await css('.a{-moz-binding:url(a.xml#b)}')).toBe(banned('-moz-binding'))
    expect(await css('@\\69mport url(https://example.com/a.css);')).toBe(banned('@import'))
    expect(await css('@\\000069 mport url(https://example.com/a.css);')).toBe(banned('@import'))
    expect(await css('@im/**/port url(https://example.com/a.css);')).toBe(banned('@import'))
    expect(await css('.a{background:url(java\\script:alert(1))}')).toBe(banned('javascript:'))
    expect(await css(`.a{color:red}${String.fromCharCode(0)}`)).toBe(
      'design.css: A null byte cannot be stored. Paste the text again without it.',
    )
    expect(await css('a'.repeat(20_001))).toBe('design.css takes at most 20000 characters.')
    expect(await css(5)).toBe('design.css has to be text, not a number.')
    const written = '.hero > td { color: red !important }\n@media (max-width: 600px) { .hero { padding: 0 !important } }'
    const held = await taken([], { css: written })
    expect(held.css).toBe(written)
    expect((await taken([], { css: 'a'.repeat(20_000) })).css).toHaveLength(20_000)
  })

  test('a block named page or body takes no rules, because the page owns those two classes', async () => {
    expect(await refusedBy([{ kind: 'Text', id: 'page', text: 'x', only: 'phone' }])).toBe(
      'design.body.0.id: A block with the id page cannot take only, stack, phone, dark, because r-page is the class of the page itself. Give the block another id.',
    )
    expect(await refusedBy([{ kind: 'Row', id: 'body', stack: true }])).toContain(
      'design.body.0.id: A block with the id body cannot take only, stack, phone, dark, because r-body is',
    )
    expect(await refusedBy([{ kind: 'Text', id: 'body', text: 'x', dark: { color: '#fff' } }])).toContain(
      'design.body.0.id: A block with the id body',
    )
    expect(await refusedBy([{ kind: 'Text', id: 'page', text: 'x', phone: { fontSize: 1 } }])).toContain(
      'design.body.0.id: A block with the id page',
    )
    const held = await taken([
      { kind: 'Text', id: 'page', text: 'x', className: 'hero', phone: {} },
      { kind: 'Text', id: 'body', text: 'x', style: { color: '#111111' } },
      { kind: 'Text', id: 'pager', text: 'x', only: 'phone' },
    ])
    expect(held.body.map((block: any) => block.id)).toEqual(['page', 'body', 'pager'])
  })

  test('every method that takes a design checks it, and names the field', async () => {
    const { call } = worldWith(kind)
    const good = { body: [{ kind: 'Text', id: 'hello', text: 'Hello' }] }
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Checked', design: good })
    expect(made.status).toBe(200)
    const template = fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id })
    const said = async (method: string, path: string, body: unknown) => {
      const answer = await call(method, path, body)
      expect([answer.status, answer.body.error?.code]).toEqual([422, 'validation_error'])
      return answer.body.error.message as string
    }
    expect(
      await said('POST', API_PATHS.DASHBOARD_TEMPLATES, {
        name: 'Bad',
        design: { body: [{ kind: 'Text', text: 'x', only: 'watch' }] },
      }),
    ).toBe('design.body.0.only has to be one of: desktop, phone.')
    expect(await said('PATCH', template, { design: { ...good, css: '@import "a.css";' } })).toBe(
      'design.css: The CSS of an email cannot hold @import. Take it out.',
    )
    expect(
      await said('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {
        design: { body: [{ kind: 'Text', text: 'x', phone: { color: '#fff' } }] },
      }),
    ).toContain('design.body.0.phone.color: color cannot be set for phones.')
    expect(
      await said('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: made.body.id }), {
        operations: [{ op: 'update', id: 'hello', set: { className: 'r-hello' } }],
      }),
    ).toContain('operations.0.set.className: r-hello starts with r-')
    expect(
      await said('POST', API_PATHS.DASHBOARD_BROADCASTS, {
        name: 'Bad',
        audienceId: 'aud_01',
        design: { body: [{ kind: 'Text', text: 'x', stack: true }] },
      }),
    ).toBe('design.body.0.stack: A Text block does not take stack.')
    const news = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', audienceId: 'aud_01', design: good })
    expect(news.status).toBe(200)
    expect(
      await said('PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: news.body.id }), {
        design: { ...good, dark: { fontSize: '12px' } },
      }),
    ).toContain('design.dark.fontSize: fontSize cannot be set for dark mode.')
    expect((await call('GET', template)).body.design).toEqual(good)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: news.body.id }))).body.design).toEqual(good)
  })

  test('keeps the new fields as they were given, through a save, a read, a publish and a copy', async () => {
    const { call } = worldWith(kind)
    const design = {
      preview: 'A note',
      style: { backgroundColor: '#ffffff', maxWidth: '600px' },
      dark: { backgroundColor: '#000000', color: '#f4f4f5' },
      css: '.hero{letter-spacing:1px}',
      body: [
        { kind: 'Html', id: 'raw', className: 'hero wide', text: '<p>Hi {{NAME}}</p>' },
        {
          kind: 'Row',
          id: 'row',
          stack: true,
          children: [
            {
              kind: 'Column',
              id: 'left',
              only: 'desktop',
              phone: { width: '100%', paddingRight: 0 },
              dark: { borderColor: '#333333' },
              children: [{ kind: 'Text', id: 'words', text: 'Left', phone: { fontSize: '18px' } }],
            },
          ],
        },
      ],
    }
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Kept', subject: 'Hi', design })
    expect(made.status).toBe(200)
    expect(made.body.design).toEqual(design)
    expect(Object.keys(made.body.design)).toEqual(['preview', 'style', 'dark', 'css', 'body'])
    const id = made.body.id as string
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id }))).body.design).toEqual(design)
    const live = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id }))
    expect(live.body).toMatchObject({ status: 'published', version: 1, changed: false })
    const version = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_VERSION, { id, version: 1 }))
    expect(version.body.design).toEqual(design)
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id }))
    expect(copy.body.design).toEqual(design)
    expect(copy.body.html).toBe(made.body.html)
    const again = await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id }), { design: made.body.design })
    expect(again.body).toMatchObject({ html: made.body.html, changed: false })
    const news = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', audienceId: 'aud_01', design })
    expect(news.status).toBe(200)
    expect(news.body.design).toEqual(design)
    expect(news.body.html).toBe(made.body.html)
  })
})

describe('custom code in a design', () => {
  const design = {
    style: { maxWidth: '600px' },
    body: [
      { kind: 'Text', id: 'intro', text: 'Before {{NAME}}' },
      {
        kind: 'Html',
        id: 'raw',
        align: 'center',
        className: 'promo',
        style: { padding: '12px', backgroundColor: '#fafafa' },
        text: '<!--[if mso]><v:rect><![endif]--><table class="mine"><tr><td>Hi {{NAME}}, 2 &lt; 3 &amp; <b>bold</b></td></tr></table>\n<a href="{{URL}}">Open</a><img src="https://cdn.example.com/a.png" alt="A">',
      },
    ],
  }

  test('is one wrapper that holds the HTML as it was written, with the style and the classes of the block', async () => {
    const { html } = await compiled(design)
    expect(html).toContain(
      `<div class="promo" align="center" style="padding:12px;background-color:#fafafa">${design.body[1]!.text}</div>`,
    )
    expect(html).not.toContain('data-block')
    expect(html).not.toContain('data-raw')
    const bare = await compiled({ body: [{ kind: 'Html', text: '<p>Only</p>' }] })
    expect(bare.html).toContain(`<body>${BODY_CELL}><div><p>Only</p></div>${BODY_END}`)
  })

  test('carries data-block and data-raw for the canvas, and leaves its variables as they are', async () => {
    const { html } = await compiled(design, true)
    expect(html).toContain(
      `<div data-block="raw" data-raw="" class="promo" align="center" style="padding:12px;background-color:#fafafa"><!--[if mso]>`,
    )
    expect(html).toContain('Before <span data-variable="NAME">{{NAME}}</span></p>')
    expect(html).toContain('<td>Hi {{NAME}}, 2 &lt; 3 &amp; <b>bold</b></td>')
    expect(html.split('data-raw=""')).toHaveLength(2)
  })

  test('reads in the plain text as html-to-text makes it', async () => {
    const { text } = await compiled(design)
    expect(text).toBe('Before {{NAME}}\n\nHi {{NAME}}, 2 < 3 & bold\n\nOpen {{URL}}')
    const marked = await compiled(design, true)
    expect(marked.text).toBe(text)
  })

  test('takes a whole pasted document as it is, and leaves its title, styles and scripts out of the text', async () => {
    const pasted =
      '<!DOCTYPE html><html><head><title>A title</title><style>p{color:red}</style></head><body style="margin:0"><p>Inside</p><script>track()</script></body></html>'
    const { html, text } = await compiled({
      body: [
        { kind: 'Text', text: 'Before' },
        { kind: 'Html', text: pasted },
        { kind: 'Text', text: 'After' },
      ],
    })
    expect(html).toContain(`<div>${pasted}</div>`)
    expect(text).toBe('Before\n\nInside\n\nAfter')
  })

  test.each(STORES)('lists its variables and fills them when it is sent, on the %s store', async (kind) => {
    const { call, handed } = worldWith(kind)
    const made = await call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Coded',
      alias: 'coded',
      subject: 'For {{NAME}}',
      from: SENDER,
      design,
    })
    expect(made.status).toBe(200)
    expect([...made.body.variables].sort()).toEqual(['NAME', 'URL'])
    expect(made.body.html).toContain('<td>Hi {{NAME}}, 2 &lt; 3 &amp; <b>bold</b></td>')
    const rendered = await call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, {
      design,
      marks: true,
      variables: { NAME: '<i>Ada</i>', URL: 'javascript:alert(1)' },
    })
    expect(rendered.body.html).toContain('<td>Hi &lt;i&gt;Ada&lt;/i&gt;, 2 &lt; 3 &amp; <b>bold</b></td>')
    expect(rendered.body.html).toContain('<a href="#">Open</a>')
    expect(rendered.body.text).toContain('Hi <i>Ada</i>, 2 < 3 & bold')
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    const missing = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      to: 'ada@example.com',
      template: { id: 'coded', variables: { NAME: 'Ada' } },
    })
    expect(missing.body.error.code).toBe('template_variable_missing')
    expect(missing.body.error.message).toContain('URL')
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      to: 'ada@example.com',
      template: { id: 'coded', variables: { NAME: 'Ada & <co>', URL: 'https://example.com/go?a=1&b=2' } },
    })
    expect(sent.status).toBe(200)
    const letter = handed[0]!.email
    expect(letter.subject).toBe('For Ada & <co>')
    expect(letter.html).toContain('<td>Hi Ada &amp; &lt;co&gt;, 2 &lt; 3 &amp; <b>bold</b></td>')
    expect(letter.html).toContain('<a href="https://example.com/go?a=1&amp;b=2">Open</a>')
    expect(letter.html).not.toContain('{{')
    expect(letter.text).toBe('Before Ada & <co>\n\nHi Ada & <co>, 2 < 3 & bold\n\nOpen https://example.com/go?a=1&b=2')
  })
})

describe('the rules a design makes for phones and dark mode', () => {
  test('adds nothing to a design that uses none of it', async () => {
    const { html } = await compiled({
      style: { backgroundColor: '#ffffff', maxWidth: '600px' },
      body: [
        { kind: 'Section', children: [{ kind: 'Text', text: 'Plain' }] },
        { kind: 'Row', stack: false, children: [{ kind: 'Column', phone: {}, dark: {} }] },
      ],
    })
    expect(html).not.toContain(' class=')
    expect(html).not.toContain('<style')
    expect(html).not.toContain('color-scheme')
    expect(headOf(html)).toBe(
      '<head><meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/><meta name="x-apple-disable-message-reformatting"/></head>',
    )
  })

  test('gives a block that has a rule one class, before its own, and one that has none only its own', async () => {
    const { html } = await compiled(
      {
        body: [
          { kind: 'Text', id: 'a', text: 'A', only: 'desktop', className: 'hero wide' },
          { kind: 'Text', id: 'b', text: 'B', className: 'quiet' },
          { kind: 'Text', id: 'c', text: 'C', phone: { fontSize: '18px' } },
          { kind: 'Text', id: 'd', text: 'D' },
        ],
      },
      true,
    )
    expect(html).toContain('<p data-block="a" class="r-a hero wide" style=')
    expect(html).toContain('<p data-block="b" class="quiet" style=')
    expect(html).toContain('<p data-block="c" class="r-c" style=')
    expect(html).toContain('<p data-block="d" style=')
    expect(sheetsOf(html)).toEqual([`${PHONE}{.r-a{${HIDDEN}}.r-c{font-size:18px!important}}`])
  })

  test('hides a desktop block on a phone, and shows a phone block there with the display its kind has', async () => {
    const { html } = await compiled({
      body: [
        { kind: 'Text', id: 'desk', text: 'Desktop', only: 'desktop' },
        { kind: 'Section', id: 'sec', only: 'phone', children: [{ kind: 'Heading', id: 'head', only: 'phone', text: 'Title' }] },
        { kind: 'Container', id: 'con', only: 'phone', children: [] },
        {
          kind: 'Row',
          id: 'row',
          only: 'phone',
          children: [
            {
              kind: 'Column',
              id: 'col',
              only: 'phone',
              children: [
                { kind: 'Button', id: 'cta', only: 'phone', href: 'https://example.com', text: 'Go' },
                { kind: 'Link', id: 'link', only: 'phone', href: 'https://example.com', text: 'Go' },
              ],
            },
          ],
        },
        { kind: 'Text', id: 'text', only: 'phone', text: 'Phone' },
        { kind: 'Img', id: 'img', only: 'phone', src: 'https://cdn.example.com/p.png' },
        { kind: 'Hr', id: 'hr', only: 'phone' },
        { kind: 'Markdown', id: 'md', only: 'phone', text: '**bold**' },
        { kind: 'CodeBlock', id: 'code', only: 'phone', text: 'a = 1' },
        { kind: 'CodeInline', id: 'inline', only: 'phone', text: 'bun test' },
        { kind: 'Html', id: 'raw', only: 'phone', text: '<p>Raw</p>' },
      ],
    })
    const ids = ['sec', 'head', 'con', 'row', 'col', 'cta', 'link', 'text', 'img', 'hr', 'md', 'code', 'inline', 'raw']
    const shown = (selector: string, display: string) => `${selector}{display:${display}!important;${SHOWN}}`
    expect(sheetsOf(html)).toEqual([
      [
        ...ids.map((id) => `.r-${id}{${HIDDEN}}`),
        `${PHONE}{`,
        `.r-desk{${HIDDEN}}`,
        shown('.r-sec', 'table'),
        shown('.r-head', 'block'),
        shown('.r-con', 'table'),
        shown('.r-row', 'table'),
        shown('.r-col', 'table-cell'),
        shown('.r-cta', 'inline-block'),
        shown('.r-link', 'inline-block'),
        shown('.r-text', 'block'),
        shown('.r-img', 'block'),
        shown('.r-hr', 'block'),
        shown('.r-md', 'block'),
        shown('.r-code', 'block'),
        shown('code.r-inline', 'inline-block'),
        shown('.r-raw', 'block'),
        '}',
      ].join(''),
    ])
    expect(html).toContain('<table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" class="r-sec">')
    expect(html).toContain('<table align="center" width="100%" class="r-con" border="0"')
    expect(html).toContain('role="presentation" class="r-row"><tbody style="width:100%"><tr style="width:100%"><td class="r-col" data-id="__react-email-column">')
    expect(html).toContain('<a href="https://example.com" class="r-cta" style=')
    expect(html).toContain('<a href="https://example.com" class="r-link" style=')
    expect(html).toContain('<img class="r-img" src="https://cdn.example.com/p.png"')
    expect(html).toContain('<hr class="r-hr" style=')
    expect(html).toContain('<h1 class="r-head">Title</h1>')
    expect(html).toContain('<div class="r-md" data-id="react-email-markdown">')
    expect(html).toContain('<div class="r-code"><pre style=')
    expect(html).toContain('<code class="r-inline cino">bun test</code><span class="r-inline cio" style="display:none">bun test</span>')
    expect(html).toContain('<div class="r-raw"><p>Raw</p></div>')
  })

  test('puts the columns of a stacked Row under each other, and lets a column keep its own phone rules', async () => {
    const { html } = await compiled({
      body: [
        {
          kind: 'Row',
          id: 'row',
          stack: true,
          phone: { padding: '0 12px' },
          children: [
            { kind: 'Column', id: 'left', width: '50%', children: [] },
            { kind: 'Column', id: 'gone', only: 'desktop', children: [] },
            { kind: 'Column', id: 'new', only: 'phone', children: [] },
            { kind: 'Column', id: 'half', phone: { width: '50%' }, children: [] },
          ],
        },
        { kind: 'Row', id: 'side', children: [{ kind: 'Column', id: 'beside', only: 'phone', children: [] }] },
      ],
    })
    expect(sheetsOf(html)).toEqual([
      [
        `.r-new{${HIDDEN}}`,
        `.r-beside{${HIDDEN}}`,
        `${PHONE}{`,
        '.r-row>*>*>*{display:block!important;width:100%!important;box-sizing:border-box!important}',
        '.r-row{padding:0 12px!important}',
        `.r-gone{${HIDDEN}}`,
        `.r-new{display:block!important;${SHOWN}}`,
        '.r-half{width:50%!important}',
        `.r-beside{display:table-cell!important;${SHOWN}}`,
        '}',
      ].join(''),
    ])
    expect(html).toContain(
      'role="presentation" class="r-row"><tbody style="width:100%"><tr style="width:100%"><td width="50%" data-id="__react-email-column"></td><td class="r-gone" data-id="__react-email-column"></td>',
    )
  })

  test('replaces the style of a block on a phone, and its colours in dark mode, where the style sits', async () => {
    const { html } = await compiled({
      body: [
        {
          kind: 'Text',
          id: 'words',
          text: 'Words',
          style: { fontSize: '16px', color: '#111111' },
          phone: { fontSize: 20, lineHeight: 1.5, marginTop: 0, textAlign: 'center', padding: '8px 12px' },
          dark: { color: '#f4f4f5', backgroundColor: '#000000', borderColor: 'transparent' },
        },
        { kind: 'CodeBlock', id: 'code', text: 'a = 1', phone: { fontSize: '11px' }, dark: { backgroundColor: '#111111' } },
        { kind: 'CodeInline', id: 'inline', text: 'bun', phone: { fontSize: '12px' }, dark: { color: '#eeeeee' } },
        { kind: 'Html', id: 'raw', text: '<p>Raw</p>', phone: { padding: 0 }, dark: { color: '#ffffff' } },
      ],
    })
    expect(sheetsOf(html)).toEqual([
      [
        `${PHONE}{`,
        '.r-words{font-size:20px!important;line-height:1.5!important;margin-top:0px!important;text-align:center!important;padding:8px 12px!important}',
        '.r-code>pre{font-size:11px!important}',
        '.r-inline{font-size:12px!important}',
        '.r-raw{padding:0px!important}',
        '}',
        `${DARK}{`,
        '.r-words{color:#f4f4f5!important;background-color:#000000!important;border-color:transparent!important}',
        '.r-code>pre{background-color:#111111!important}',
        '.r-inline{color:#eeeeee!important}',
        '.r-raw{color:#ffffff!important}',
        '}',
      ].join(''),
    ])
    expect(headOf(html)).toContain(`${SCHEME_METAS}<style>`)
    expect(html).toContain('<p class="r-words" style="font-size:16px;line-height:24px;color:#111111;')
  })

  test('gives the page its dark colours on the body and on the wrapper, with or without a page style', async () => {
    const styled = await compiled(
      {
        style: { backgroundColor: '#ffffff', maxWidth: '600px', color: '#111111' },
        dark: { backgroundColor: '#000000', color: '#f4f4f5', borderColor: '#333333' },
        body: [{ kind: 'Text', id: 'a', text: 'A' }],
      },
      true,
    )
    expect(sheetsOf(styled.html)).toEqual([
      `${DARK}{${BODY_RULE}{background-color:#000000!important}.r-page{background-color:#000000!important;color:#f4f4f5!important;border-color:#333333!important}}`,
    ])
    expect(styled.html).toContain(
      `<body class="r-body" style="background-color:#ffffff">${BODY_CELL} style="background-color:#ffffff">`,
    )
    expect(styled.html).toContain(
      'role="presentation" data-page="" class="r-page" style="margin:0 auto;background-color:#ffffff;max-width:600px;color:#111111">',
    )
    expect(headOf(styled.html)).toContain(SCHEME_METAS)
    const bare = await compiled({ dark: { color: '#f4f4f5' }, body: [{ kind: 'Text', id: 'a', text: 'A' }] })
    expect(sheetsOf(bare.html)).toEqual([`${DARK}{.r-page{color:#f4f4f5!important}}`])
    expect(bare.html).toContain(
      `<body class="r-body">${BODY_CELL}><table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" class="r-page"><tbody><tr><td><p style=`,
    )
    const light = await compiled({ style: { backgroundColor: '#ffffff' }, dark: {}, body: [] })
    expect(light.html).toContain(
      `<body style="background-color:#ffffff">${BODY_CELL} style="background-color:#ffffff">`,
    )
    expect(light.html).not.toContain('r-page')
    expect(light.html).not.toContain('color-scheme')
  })

  test('says it takes both colour schemes when anything in it is dark, and not otherwise', async () => {
    const block = await compiled({ body: [{ kind: 'Text', text: 'A', dark: { color: '#ffffff' } }] })
    expect(headOf(block.html)).toContain(SCHEME_METAS)
    const deep = await compiled({
      body: [{ kind: 'Section', children: [{ kind: 'Row', children: [{ kind: 'Column', dark: { backgroundColor: '#000' } }] }] }],
    })
    expect(headOf(deep.html)).toContain(SCHEME_METAS)
    const written = await compiled({ css: '@media (Prefers-Color-Scheme: dark){.a{color:#fff}}', body: [] })
    expect(headOf(written.html)).toContain(SCHEME_METAS)
    const phone = await compiled({ css: '.a{color:red}', body: [{ kind: 'Text', text: 'A', only: 'phone' }] })
    expect(headOf(phone.html)).not.toContain('color-scheme')
  })

  test('writes the CSS of the design as it was given, last in the head, so it wins', async () => {
    const css = '.hero > td { color: red !important }\n@media (max-width: 600px) { .hero { padding: 0 !important } }\n.q::after { content: "<\\201C>" }'
    const { html } = await compiled({
      fonts: [
        {
          family: 'Inter',
          fallback: 'Helvetica, Arial, sans-serif',
          url: 'https://cdn.example.com/fonts/inter.woff2',
          format: 'woff2',
        },
      ],
      dark: { color: '#ffffff' },
      css,
      body: [{ kind: 'Text', id: 'a', text: 'A', only: 'desktop', className: 'hero' }],
    })
    const sheets = sheetsOf(html)
    expect(sheets).toHaveLength(3)
    expect(sheets[0]).toStartWith('@font-face{font-family:Inter;')
    expect(sheets[1]).toBe(`${PHONE}{.r-a{${HIDDEN}}}${DARK}{.r-page{color:#ffffff!important}}`)
    expect(sheets[2]).toBe(css)
    expect(headOf(html)).toStartWith(
      `<head><meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/><meta name="x-apple-disable-message-reformatting"/>${SCHEME_METAS}<style>@font-face`,
    )
    expect(headOf(html)).toEndWith(`<style>${css}</style></head>`)
    const blank = await compiled({ css: '  \n ', body: [] })
    expect(blank.html).not.toContain('<style')
  })

  test('keeps both a desktop block and a phone block in the plain text', async () => {
    const { text } = await compiled({
      body: [
        { kind: 'Text', text: 'For a wide screen', only: 'desktop' },
        { kind: 'Text', text: 'For a phone', only: 'phone', className: 'small' },
      ],
    })
    expect(text).toBe('For a wide screen\n\nFor a phone')
  })
})

describe.each(STORES)('the new fields, changed by operations, on the %s store', (kind) => {
  const design = {
    style: { maxWidth: '600px' },
    body: [
      { kind: 'Heading', id: 'title', text: 'Hi {{NAME}}' },
      {
        kind: 'Row',
        id: 'row',
        children: [
          { kind: 'Column', id: 'left', children: [{ kind: 'Text', id: 'words', text: 'Left' }] },
          { kind: 'Column', id: 'right', children: [] },
        ],
      },
    ],
  }
  const blockOf = (blocks: any[], id: string): any =>
    blocks.flatMap((block) => [block, ...(block.children ? [blockOf(block.children, id)] : [])]).find((block) => block?.id === id)
  const built = async () => {
    const world = worldWith(kind)
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Built', subject: 'Hi', design })
    expect(made.status).toBe(200)
    const id = made.body.id as string
    const edit = (operations: unknown) =>
      world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id }), { operations })
    const read = () => world.call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id }))
    const refusal = async (operations: unknown) => {
      const answer = await edit(operations)
      expect([answer.status, answer.body.error?.code]).toEqual([422, 'validation_error'])
      return answer.body.error.message as string
    }
    return { ...world, made, id, edit, read, refusal }
  }

  test('sets and clears the class, the device and the stacking of a block through set', async () => {
    const { edit, read } = await built()
    const set = await edit([
      { op: 'update', id: 'title', set: { className: 'hero wide', only: 'desktop' } },
      { op: 'update', id: 'row', set: { stack: true } },
    ])
    expect(set.status).toBe(200)
    expect(blockOf(set.body.design.body, 'title')).toEqual({
      kind: 'Heading',
      id: 'title',
      className: 'hero wide',
      only: 'desktop',
      text: 'Hi {{NAME}}',
    })
    expect(blockOf(set.body.design.body, 'row').stack).toBe(true)
    expect(set.body.html).toContain('<h1 class="r-title hero wide">Hi {{NAME}}</h1>')
    expect(sheetsOf(set.body.html)).toEqual([
      `${PHONE}{.r-title{${HIDDEN}}.r-row>*>*>*{display:block!important;width:100%!important;box-sizing:border-box!important}}`,
    ])
    expect((await read()).body.design).toEqual(set.body.design)
    const cleared = await edit([
      { op: 'update', id: 'title', set: { className: null, only: null } },
      { op: 'update', id: 'row', set: { stack: null } },
    ])
    expect(cleared.status).toBe(200)
    expect(cleared.body.design).toEqual(design)
    expect(cleared.body.html).not.toContain('class=')
    expect(cleared.body.html).not.toContain('<style')
  })

  test('merges the phone style and the dark colours of a block, and takes a property out with null', async () => {
    const { edit, read } = await built()
    const first = await edit([
      {
        op: 'update',
        id: 'words',
        phone: { 'font-size': '18px', padding: 8 },
        dark: { color: '#ffffff', 'background-color': '#000000' },
      },
    ])
    expect(first.status).toBe(200)
    expect(blockOf(first.body.design.body, 'words')).toEqual({
      kind: 'Text',
      id: 'words',
      phone: { fontSize: '18px', padding: 8 },
      dark: { color: '#ffffff', backgroundColor: '#000000' },
      text: 'Left',
    })
    expect(sheetsOf(first.body.html)).toEqual([
      `${PHONE}{.r-words{font-size:18px!important;padding:8px!important}}${DARK}{.r-words{color:#ffffff!important;background-color:#000000!important}}`,
    ])
    const second = await edit([
      { op: 'update', id: 'words', phone: { fontSize: null, lineHeight: 1.4 }, dark: { backgroundColor: null } },
    ])
    expect(blockOf(second.body.design.body, 'words')).toEqual({
      kind: 'Text',
      id: 'words',
      phone: { padding: 8, lineHeight: 1.4 },
      dark: { color: '#ffffff' },
      text: 'Left',
    })
    const third = await edit([
      { op: 'update', id: 'words', phone: { padding: null, 'line-height': null }, dark: { color: null } },
    ])
    expect(blockOf(third.body.design.body, 'words')).toEqual({ kind: 'Text', id: 'words', text: 'Left' })
    expect(third.body.design).toEqual(design)
    expect((await read()).body.design).toEqual(design)
  })

  test('sets the CSS and the dark colours of the page, and clears them', async () => {
    const { edit } = await built()
    const css = '.hero{color:red !important}'
    const paged = await edit([{ op: 'page', css, dark: { 'background-color': '#000000', color: '#f4f4f5' } }])
    expect(paged.status).toBe(200)
    expect(paged.body.design).toEqual({ ...design, dark: { backgroundColor: '#000000', color: '#f4f4f5' }, css })
    expect(sheetsOf(paged.body.html)).toEqual([
      `${DARK}{${BODY_RULE}{background-color:#000000!important}.r-page{background-color:#000000!important;color:#f4f4f5!important}}`,
      css,
    ])
    expect(paged.body.html).toContain('<body class="r-body">')
    const less = await edit([{ op: 'page', dark: { backgroundColor: null } }])
    expect(less.body.design.dark).toEqual({ color: '#f4f4f5' })
    expect(less.body.design.css).toBe(css)
    const none = await edit([{ op: 'page', css: null, dark: { color: null } }])
    expect(none.body.design).toEqual(design)
    expect(none.body.html).not.toContain('<style')
    expect(none.body.html).not.toContain('r-body')
  })

  test('adds custom code as a block, and changes its HTML', async () => {
    const { edit } = await built()
    const added = await edit([
      { op: 'insert', parent: 'right', block: { kind: 'Html', id: 'raw', text: '<p>Raw {{CODE}}</p>', only: 'phone' } },
    ])
    expect(added.status).toBe(200)
    expect(added.body.html).toContain('<div class="r-raw"><p>Raw {{CODE}}</p></div>')
    expect([...added.body.variables].sort()).toEqual(['CODE', 'NAME'])
    const changed = await edit([{ op: 'update', id: 'raw', set: { text: '<p>Changed</p>', only: null } }])
    expect(changed.body.html).toContain('<div><p>Changed</p></div>')
    expect(changed.body.variables).toEqual(['NAME'])
    const copied = await edit([{ op: 'duplicate', id: 'raw' }])
    expect(blockOf(copied.body.design.body, 'right').children.map((block: any) => block.kind)).toEqual(['Html', 'Html'])
  })

  test('refuses what the new fields do not take, names the operation and its field, and saves nothing', async () => {
    const { refusal, read, made } = await built()
    expect(await refusal([{ op: 'update', id: 'title', set: { stack: true } }])).toBe(
      'operations.0.set.stack: A Heading block does not take stack.',
    )
    expect(await refusal([{ op: 'update', id: 'title', set: { only: 'watch' } }])).toBe(
      'operations.0.set.only has to be one of: desktop, phone.',
    )
    expect(await refusal([{ op: 'update', id: 'title', set: { className: 'two  spaces' } }])).toContain(
      'operations.0.set.className: A class is one name',
    )
    expect(await refusal([{ op: 'update', id: 'title', set: { text: 'x'.repeat(20_001) } }])).toBe(
      'operations.0.set.text takes at most 20000 characters.',
    )
    expect(await refusal([{ op: 'update', id: 'title', phone: { color: '#fff' } }])).toContain(
      'operations.0.phone.color: color cannot be set for phones.',
    )
    expect(await refusal([{ op: 'update', id: 'title', phone: { fontSize: 'big' } }])).toBe(
      'operations.0.phone.fontSize: big is not a value fontSize takes.',
    )
    expect(await refusal([{ op: 'update', id: 'title', dark: { fontSize: '12px' } }])).toContain(
      'operations.0.dark.fontSize: fontSize cannot be set for dark mode.',
    )
    expect(await refusal([{ op: 'page', dark: { padding: '4px' } }])).toContain(
      'operations.0.dark.padding: padding cannot be set for dark mode.',
    )
    expect(await refusal([{ op: 'page', css: '@import "a.css";' }])).toBe(
      'operations.0.css: The CSS of an email cannot hold @import. Take it out.',
    )
    expect(await refusal([{ op: 'page', css: 'a'.repeat(20_001) }])).toBe(
      'operations.0.css takes at most 20000 characters.',
    )
    expect(await refusal([{ op: 'page', phone: { fontSize: '12px' } }])).toBe(
      'operations.0.phone: The page operation does not take phone.',
    )
    expect(await refusal([{ op: 'update', id: 'title', css: '.a{}' }])).toBe(
      'operations.0.css: The update operation does not take css.',
    )
    expect(await refusal([{ op: 'move', id: 'title', dark: { color: '#fff' } }])).toBe(
      'operations.0.dark: The move operation does not take dark.',
    )
    expect(await refusal([{ op: 'insert', block: { kind: 'Html' } }])).toBe(
      'operations.0.block.text: A Html block needs text.',
    )
    expect(await refusal([{ op: 'insert', parent: 'row', block: { kind: 'Html', text: '<p>x</p>' } }])).toBe(
      'operations.0.block: A Row takes Column blocks only. Put this block inside a Column.',
    )
    expect(await refusal([{ op: 'insert', block: { kind: 'Text', text: 'x', phone: { display: 'none' } } }])).toContain(
      'operations.0.block.phone.display: display cannot be set for phones.',
    )
    expect(
      await refusal([
        { op: 'update', id: 'words', phone: { fontSize: '18px' } },
        { op: 'update', id: 'row', set: { stack: true } },
        { op: 'update', id: 'left', set: { stack: true } },
      ]),
    ).toBe('operations.2.set.stack: A Column block does not take stack.')
    expect((await read()).body).toEqual(made.body)
  })

  test('describes the new fields to an agent that lists the tools', async () => {
    const { call } = await built()
    const tools = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
    const tool = tools.body.result.tools.find((offered: any) => offered.name === 'templates_edit')
    const operation = tool.inputSchema.properties.operations.items.properties
    for (const field of ['phone', 'dark', 'css']) expect(operation[field].description.length).toBeGreaterThan(20)
    for (const field of ['className', 'only', 'stack']) {
      expect(operation.set.properties[field].description.length).toBeGreaterThan(20)
    }
    expect(operation.block).toEqual({
      type: 'object',
      description: expect.stringContaining('a block in the `design.body` of `templates_create`'),
    })
    const create = tools.body.result.tools.find((offered: any) => offered.name === 'templates_create')
    const [design] = create.inputSchema.properties.design.anyOf
    const block = design.properties.body.items.properties
    for (const field of ['className', 'only', 'phone', 'dark', 'stack']) {
      expect(block[field].description.length).toBeGreaterThan(20)
    }
    expect(block.kind.enum).toContain('Html')
    for (const field of ['dark', 'css']) expect(design.properties[field].description.length).toBeGreaterThan(20)
    const render = tools.body.result.tools.find((offered: any) => offered.name === 'templates_render')
    expect(render.inputSchema.properties.design).toEqual({
      type: 'object',
      description: expect.stringContaining('the `design` of `templates_create`'),
    })
  })
})

describe.each(STORES)('the images of custom code, on the %s store', (kind) => {
  const code = [
    `<p><img src="${LOGO}" alt="">`,
    `<img alt='Hero' src='${HERO.replace('&', '&amp;')}'>`,
    '<IMG SRC="https://cdn.example.com/upper.png">',
    '<img src="{{PICTURE}}">',
    '<img src="http://cdn.example.com/plain.png">',
    '<div style="background-image:url(https://cdn.example.com/css.png)"></div>',
    '<a href="https://cdn.example.com/linked.png">a link</a></p>',
  ].join('')
  const design = {
    body: [
      { kind: 'Img', id: 'picture', src: 'https://cdn.example.com/block.png', alt: 'A block' },
      { kind: 'Section', id: 'box', children: [{ kind: 'Html', id: 'raw', text: code }] },
      { kind: 'Text', id: 'words', text: '<img src="https://cdn.example.com/in-text.png">' },
    ],
  }

  test('finds the src of every img tag and the images of its CSS when a template or a broadcast is saved', async () => {
    const world = worldWith(kind)
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Coded', design })
    expect(made.status).toBe(200)
    expect(await world.sources()).toEqual(
      [
        HERO,
        LOGO,
        'https://cdn.example.com/block.png',
        'https://cdn.example.com/css.png',
        'https://cdn.example.com/upper.png',
      ].sort(),
    )
    expect(world.images.calls).toEqual([])
    const edited = await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id: made.body.id }), {
      operations: [{ op: 'update', id: 'raw', set: { text: '<img src="https://cdn.example.com/edited.png">' } }],
    })
    expect(edited.status).toBe(200)
    expect(await world.sources()).toContain('https://cdn.example.com/edited.png')
    const other = worldWith(kind)
    const news = await other.call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'News',
      audienceId: 'aud_01',
      design: { body: [{ kind: 'Html', text: `<img src="${LOGO}">` }] },
    })
    expect(news.status).toBe(200)
    expect(await other.sources()).toEqual([LOGO])
  })

  test('finds the images a Markdown block names, inline, by reference or in its HTML, and links their copies', async () => {
    const world = worldWith(kind)
    const text = [
      '![Logo](https://cdn.example.com/md-inline.png "The logo")',
      'A ![badge][Badge Mark] and a ![shortcut].',
      '<img src="https://cdn.example.com/md-html.png">',
      '[a page](https://cdn.example.com/page.png) and [another][unused]',
      '',
      '[badge mark]: https://cdn.example.com/md-reference.png',
      '[shortcut]: <https://cdn.example.com/md-shortcut.png>',
      '[unused]: https://cdn.example.com/not-an-image.png',
    ].join('\n')
    const design = { body: [{ kind: 'Markdown', text }] }
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, { name: 'Written', subject: 'Written', from: SENDER, design })
    expect(made.status).toBe(200)
    expect(await world.sources()).toEqual(
      [
        'https://cdn.example.com/md-html.png',
        'https://cdn.example.com/md-inline.png',
        'https://cdn.example.com/md-reference.png',
        'https://cdn.example.com/md-shortcut.png',
      ].sort(),
    )
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    expect(await copyDueImages(world.store, world.ports)).toBe(4)
    const copies = (await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=ready`)).body.data as any[]
    const copyOf = (source: string) => copies.find((image) => image.source === source).url as string
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { to: 'ada@example.com', template: { id: made.body.id } })
    expect(sent.status).toBe(200)
    const html = world.handed[0]!.email.html ?? ''
    for (const source of ['md-inline', 'md-reference', 'md-shortcut']) {
      expect(html).toContain(copyOf(`https://cdn.example.com/${source}.png`))
      expect(html).not.toContain(`https://cdn.example.com/${source}.png`)
    }
    expect(html).toContain('https://cdn.example.com/page.png')
  })

  test('leaves the placeholder of a new image block alone', async () => {
    const world = worldWith(kind)
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Fresh',
      design: {
        body: [
          { kind: 'Img', src: DASHBOARD_DESIGN_IMAGE_PLACEHOLDER },
          { kind: 'Img', src: LOGO },
        ],
      },
    })
    expect(made.status).toBe(200)
    expect(await world.sources()).toEqual([LOGO])
  })

  test('links the copies in the mail that goes out, keeps the HTML as it was written, and shows the editor the copies', async () => {
    const world = worldWith(kind)
    const made = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATES, {
      name: 'Coded',
      subject: 'Coded',
      from: SENDER,
      design,
      defaults: { PICTURE: 'https://cdn.example.com/filled.png' },
    })
    expect(made.body.html).toContain(code)
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    expect(await copyDueImages(world.store, world.ports)).toBe(5)
    const copies = (await world.call('GET', `${API_PATHS.DASHBOARD_IMAGES}?status=ready`)).body.data as any[]
    const copyOf = (source: string) => copies.find((image) => image.source === source).url as string
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, {
      to: 'ada@example.com',
      template: { id: made.body.id },
    })
    expect(sent.status).toBe(200)
    const html = world.handed[0]!.email.html ?? ''
    expect(html).toContain(
      [
        `<div><p><img src="${copyOf(LOGO)}" alt="">`,
        `<img alt='Hero' src='${copyOf(HERO)}'>`,
        `<IMG SRC="${copyOf('https://cdn.example.com/upper.png')}">`,
        '<img src="https://cdn.example.com/filled.png">',
        '<img src="http://cdn.example.com/plain.png">',
        `<div style="background-image:url(${copyOf('https://cdn.example.com/css.png')})"></div>`,
        '<a href="https://cdn.example.com/linked.png">a link</a></p></div>',
      ].join(''),
    )
    expect(html).toContain(`src="${copyOf('https://cdn.example.com/block.png')}"`)
    expect(html).toContain('&lt;img src=&quot;https://cdn.example.com/in-text.png&quot;&gt;')
    const kept = await world.call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))
    expect(kept.body.html).toBe(made.body.html)
    expect(kept.body.design).toEqual(design)
    const rendered = await world.call('POST', API_PATHS.DASHBOARD_TEMPLATE_RENDER, { design, marks: true })
    expect(rendered.body.html).toContain(`<img src="${copyOf(LOGO)}" alt="">`)
    expect(rendered.body.html).toContain(`src="${copyOf('https://cdn.example.com/block.png')}"`)
    expect(rendered.body.html).toContain('<img src="{{PICTURE}}">')
    expect(rendered.body.html).toContain('<img src="http://cdn.example.com/plain.png">')
  })
})
