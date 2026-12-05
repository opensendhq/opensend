import { beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import * as sdk from '@open-send/opensend'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_BODY_MAX, DASHBOARD_TEMPLATE_VARIABLES_MAX, DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import { DASHBOARD_DESIGN_ID, DASHBOARD_DESIGN_WHOLE_SLOT } from '#api/constants/dashboard-design'
import { DASHBOARD_DOCS_API_URL, DASHBOARD_DOCS_SNIPPET_FILES } from '#api/constants/dashboard-docs-world'
import { DASHBOARD_VARIABLE_MAX } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_STARTER_CATEGORY_ORDER,
  DASHBOARD_STARTER_STYLE_DESCRIPTIONS,
  DASHBOARD_STARTER_STYLE_ORDER,
  DASHBOARD_STARTER_STYLES,
} from '#api/constants/dashboard-starter-kit'
import { DASHBOARD_STARTER_SPECS } from '#api/constants/dashboard-starter-specs'
import { DASHBOARD_STARTER_STYLE_TOKENS } from '#api/constants/dashboard-starter-styles'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { designInput, designWithIds } from '#api/lib/dashboard/design-schemas'
import { dashboardMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { slotsIn } from '#api/lib/dashboard/slots'
import { starterDesign } from '#api/lib/dashboard/starter-build'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { docsSnippetPath } from '#api/testing/docs-reference'
import { docsWorld } from '#api/testing/docs-world'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'

const ORIGIN = 'http://localhost'
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const OWNER = 'nm_live_owner'
const LINKED: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}
const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}
const STARTERS = API_PATHS.DASHBOARD_TEMPLATE_STARTERS
const TEMPLATES = API_PATHS.DASHBOARD_TEMPLATES
const starterPath = (id: string, query = ''): string => `${fillPath(API_PATHS.DASHBOARD_TEMPLATE_STARTER, { id })}${query}`

const COUNTS: Record<string, number> = {
  account: 8,
  commerce: 8,
  notify: 4,
  marketing: 3,
  events: 7,
  hospitality: 4,
  health: 4,
  education: 4,
  'real-estate': 4,
  nonprofit: 4,
  travel: 4,
  recruiting: 5,
  community: 4,
}

const everyBlock = (blocks: DashboardDesignBlock[]): DashboardDesignBlock[] =>
  blocks.flatMap((block) => [block, ...everyBlock(block.children ?? [])])

const drawings = DASHBOARD_STARTER_SPECS.flatMap((spec) =>
  DASHBOARD_STARTER_STYLE_ORDER.map((style) => ({ spec, style, name: `${spec.slug} in ${style}` })),
)

const appWith = () => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const ports = dashboardPorts()
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      DEMO,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  return { store, call }
}

let makeStore = STORES.memory!

const linked = () => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const base = dashboardPorts()
  const platform = dashboardPlatform(LINKED, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, LINKED),
    apiUrl: 'https://api.opensend.test',
    sign: (value) => signedWith(LINKED.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => platform })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      LINKED,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  return { store, api, call }
}

describe('the ready-made templates', () => {
  test('there are 63 of them in 13 categories, each with an id of its own', () => {
    expect(DASHBOARD_STARTER_SPECS).toHaveLength(63)
    expect(new Set(DASHBOARD_STARTER_SPECS.map((spec) => spec.slug)).size).toBe(63)
    const counted = Object.fromEntries(
      DASHBOARD_STARTER_CATEGORY_ORDER.map((category) => [
        category,
        DASHBOARD_STARTER_SPECS.filter((spec) => spec.category === category).length,
      ]),
    )
    expect(counted).toEqual(COUNTS)
    expect(DASHBOARD_STARTER_SPECS.map((spec) => spec.category)).toEqual(
      DASHBOARD_STARTER_CATEGORY_ORDER.flatMap((category) => Array.from({ length: COUNTS[category]! }, () => category)),
    )
    for (const spec of DASHBOARD_STARTER_SPECS) {
      expect({ slug: spec.slug, fits: DASHBOARD_DESIGN_ID.test(spec.slug) }).toEqual({ slug: spec.slug, fits: true })
      expect(spec.name.trim()).not.toBe('')
      expect(spec.description.trim()).not.toBe('')
      expect(spec.subject.trim()).not.toBe('')
      expect(spec.subject.length).toBeLessThanOrEqual(DASHBOARD_TEXT_MAX)
      expect(DASHBOARD_STARTER_STYLE_ORDER).toContain(spec.defaultStyle)
    }
  })

  test('there are six styles, each with its tokens and a line that describes it', () => {
    expect([...DASHBOARD_STARTER_STYLE_ORDER].sort()).toEqual(Object.values(DASHBOARD_STARTER_STYLES).sort())
    expect(DASHBOARD_STARTER_STYLE_ORDER).toHaveLength(6)
    for (const style of DASHBOARD_STARTER_STYLE_ORDER) {
      expect(DASHBOARD_STARTER_STYLE_TOKENS[style].page).toMatch(/^#[0-9A-F]{6}$/)
      expect(DASHBOARD_STARTER_STYLE_DESCRIPTIONS[style]).not.toContain(String.fromCharCode(0x2014))
      expect(DASHBOARD_STARTER_STYLE_DESCRIPTIONS[style].length).toBeGreaterThan(20)
    }
  })

  test('a variable of a starter has a name the product takes, a label and a default that fits', () => {
    for (const spec of DASHBOARD_STARTER_SPECS) {
      const names = spec.variables.map((variable) => variable.name)
      expect({ slug: spec.slug, twice: names.filter((name, index) => names.indexOf(name) !== index) }).toEqual({ slug: spec.slug, twice: [] })
      expect(names.length).toBeLessThanOrEqual(DASHBOARD_TEMPLATE_VARIABLES_MAX)
      for (const variable of spec.variables) {
        expect({ slug: spec.slug, name: variable.name, whole: DASHBOARD_DESIGN_WHOLE_SLOT.test(`{{${variable.name}}}`) }).toEqual({ slug: spec.slug, name: variable.name, whole: true })
        expect(variable.label.trim()).not.toBe('')
        expect((variable.default ?? '').length).toBeLessThanOrEqual(DASHBOARD_VARIABLE_MAX)
      }
      expect(names).not.toContain('unsubscribeUrl')
    }
  })

  test('every starter in every style builds a design the validator accepts as it stands', () => {
    expect(drawings).toHaveLength(63 * 6)
    for (const { spec, style, name } of drawings) {
      const built = starterDesign(spec, style)
      const checked = designInput.safeParse(built)
      expect({ name, problems: checked.success ? [] : checked.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`) }).toEqual({ name, problems: [] })
      if (!checked.success) continue
      expect({ name, design: designWithIds(checked.data) }).toEqual({ name, design: built })
      expect(built.fonts).toBeUndefined()
      const blocks = everyBlock(built.body)
      expect(new Set(blocks.map((block) => block.id)).size).toBe(blocks.length)
      expect(built.body.map((block) => block.id)).toEqual(['card', 'footer'])
    }
  })

  test('every one of those designs compiles to a message a template can hold, with the variables the starter lists', async () => {
    for (const { spec, style, name } of drawings) {
      const compiled = await compileDesign(starterDesign(spec, style))
      expect(compiled.html.length).toBeLessThanOrEqual(DASHBOARD_BODY_MAX)
      expect(compiled.html).toContain('<!DOCTYPE html')
      expect(compiled.html).not.toContain('@font-face')
      expect(compiled.text.trim()).not.toBe('')
      const used = [...new Set([...slotsIn(spec.subject), ...slotsIn(compiled.html), ...slotsIn(compiled.text)])].sort()
      expect({ name, variables: used }).toEqual({ name, variables: spec.variables.map((variable) => variable.name).sort() })
    }
  })

  test('a style changes the look and never the words', async () => {
    for (const spec of DASHBOARD_STARTER_SPECS) {
      const texts = await Promise.all(
        DASHBOARD_STARTER_STYLE_ORDER.map(async (style) => (await compileDesign(starterDesign(spec, style))).text),
      )
      expect({ slug: spec.slug, wordings: new Set(texts).size }).toEqual({ slug: spec.slug, wordings: 1 })
    }
    const looks = DASHBOARD_STARTER_STYLE_ORDER.map((style) => JSON.stringify(starterDesign(DASHBOARD_STARTER_SPECS[0]!, style).style))
    expect(new Set(looks).size).toBe(6)
  })
})

describe('the list of starters', () => {
  test('answers a page of them like any other list, and all of them when asked', async () => {
    const { call } = appWith()
    const first = await call('GET', STARTERS)
    expect(first.status).toBe(200)
    expect({ object: first.body.object, total: first.body.total, hasMore: first.body.hasMore, length: first.body.data.length }).toEqual({
      object: 'list',
      total: 63,
      hasMore: true,
      length: 25,
    })
    const all = await call('GET', `${STARTERS}?limit=100`)
    expect(all.body.hasMore).toBe(false)
    expect(all.body.data.map((starter: any) => starter.id)).toEqual(DASHBOARD_STARTER_SPECS.map((spec) => spec.slug))
    for (const starter of all.body.data) {
      expect(starter.object).toBe('template_starter')
      expect(starter.styles).toEqual(['minimal', 'modern', 'bold', 'classic', 'dark', 'soft'])
      expect(starter.styles).toContain(starter.defaultStyle)
      expect(Object.keys(starter).sort()).toEqual(['category', 'defaultStyle', 'description', 'id', 'name', 'object', 'styles', 'subject'])
    }
    const last = await call('GET', `${STARTERS}?limit=10&offset=60`)
    expect({ length: last.body.data.length, hasMore: last.body.hasMore, total: last.body.total }).toEqual({ length: 3, hasMore: false, total: 63 })
  })

  test('filters by category and by a text in the name or the description', async () => {
    const { call } = appWith()
    const marketing = await call('GET', `${STARTERS}?category=marketing`)
    expect(marketing.body.data.map((starter: any) => starter.id)).toEqual(['product-announcement', 'announcement', 'waitlist-invite'])
    expect(marketing.body.total).toBe(3)
    const receipts = await call('GET', `${STARTERS}?q=RECEIPT&limit=100`)
    expect(receipts.body.total).toBeGreaterThan(1)
    for (const starter of receipts.body.data) {
      expect(`${starter.name} ${starter.description}`.toLowerCase()).toContain('receipt')
    }
    expect(receipts.body.data.map((starter: any) => starter.id)).toContain('donation-receipt')
    const both = await call('GET', `${STARTERS}?q=receipt&category=nonprofit`)
    expect(both.body.data.map((starter: any) => starter.id)).toEqual(['donation-receipt'])
    const none = await call('GET', `${STARTERS}?q=zzzz`)
    expect(none.body).toEqual({ object: 'list', data: [], total: 0, hasMore: false })
    const wrong = await call('GET', `${STARTERS}?category=nope`)
    expect(wrong.status).toBe(422)
    expect(wrong.body.error.code).toBe('validation_error')
    expect(wrong.body.error.message).toContain('category')
  })

  test('gives the variables of a starter with their defaults, and the unsubscribe link under the name a broadcast fills', async () => {
    const { call } = appWith()
    const all = await call('GET', `${STARTERS}?limit=100`)
    const drawn = await Promise.all(
      all.body.data.map((starter: any) => call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE_STARTER, { id: starter.id }))),
    )
    const byId = new Map<string, any>(drawn.map((starter: any) => [starter.body.id, starter.body]))
    expect(byId.get('order-shipped').variables).toContainEqual({ name: 'carrier', label: 'Carrier name', kind: 'text', default: 'the carrier' })
    expect(byId.get('order-shipped').variables).toContainEqual({ name: 'trackingUrl', label: 'Tracking link', kind: 'url', default: null })
    expect(byId.get('order-shipped').variables.map((variable: any) => variable.name)).not.toContain('unsubscribe_url')
    expect(byId.get('waitlist-invite').variables).toContainEqual({ name: 'unsubscribe_url', label: 'Unsubscribe link', kind: 'url', default: null })
    const mailings = [...byId.values()].filter((starter: any) => starter.variables.some((variable: any) => variable.name === 'unsubscribe_url'))
    expect(mailings.map((starter: any) => starter.id).sort()).toEqual(['announcement', 'fundraising-appeal', 'meetup-announcement', 'new-listing-match', 'open-house-invitation', 'waitlist-invite'])
    expect(byId.get('welcome').variables.find((variable: any) => variable.name === 'productName').default).toBe(PRODUCT_NAME)
  })
})

describe('one starter', () => {
  test('comes in its default style with its design, its defaults and the message they make', async () => {
    const { call } = appWith()
    const answer = await call('GET', starterPath('verify-code'))
    expect(answer.status).toBe(200)
    const starter = answer.body
    expect({ id: starter.id, object: starter.object, style: starter.style, defaultStyle: starter.defaultStyle }).toEqual({
      id: 'verify-code',
      object: 'template_starter',
      style: 'minimal',
      defaultStyle: 'minimal',
    })
    expect(starter.defaults).toEqual({ expiryMinutes: '10', footerNote: 'You are receiving this because somebody asked to sign in.' })
    expect(starter.design.body.map((block: any) => block.id)).toEqual(['card', 'footer'])
    expect(designInput.safeParse(starter.design).success).toBe(true)
    expect(starter.design.style.backgroundColor).toBe('#F4F4F7')
    expect(starter.html).toContain('It expires in 10 minutes.')
    expect(starter.html).toContain('{{code}}')
    expect(starter.html).toContain('{{productName}}')
    expect(starter.html).not.toContain('{{expiryMinutes}}')
    expect(starter.html).not.toContain('data-block')
    expect(starter.text).toContain('Enter this code to finish signing in to {{productName}}. It expires in 10 minutes.')
    expect(starter.text).toContain('You are receiving this because somebody asked to sign in.')
    const listed = await call('GET', `${STARTERS}?q=one-time code`)
    const drawn = new Set(['style', 'design', 'defaults', 'html', 'text', 'variables'])
    const summary = Object.fromEntries(Object.entries(starter).filter(([field]) => !drawn.has(field)))
    expect(listed.body.data).toContainEqual(summary)
  })

  test('is drawn in the style that is asked for, with the same words', async () => {
    const { call } = appWith()
    const plain = await call('GET', starterPath('order-shipped'))
    const dark = await call('GET', starterPath('order-shipped', '?style=dark'))
    expect(dark.body.style).toBe('dark')
    expect(dark.body.design.style.backgroundColor).toBe('#0C0C0E')
    expect(dark.body.html).toContain('background-color:#0C0C0E')
    expect(plain.body.html).not.toContain('#0C0C0E')
    expect(dark.body.text).toBe(plain.body.text)
    expect(dark.body.defaults).toEqual(plain.body.defaults)
    expect(dark.body.html).toContain('Northwind Supply')
    expect(dark.body.html).toContain('href="https://example.com/help/delivery"')
    expect(dark.body.html).toContain('href="{{trackingUrl}}"')
    const again = await call('GET', starterPath('order-shipped', '?style=dark'))
    expect(again.body).toEqual(dark.body)
  })

  test('fills a picture and a link from their defaults, and leaves an empty link as nothing to follow', async () => {
    const { call } = appWith()
    const release = await call('GET', starterPath('product-announcement'))
    expect(release.body.html).toContain('src="https://placehold.co/1200x600/09090B/FAFAFA/png?text=Release+notes"')
    expect(release.body.html).toContain('href="https://example.com/email-preferences"')
    expect(release.body.html).toContain('href="{{readMoreUrl}}"')
    const listing = await call('GET', starterPath('new-listing-match'))
    expect(listing.body.defaults.unsubscribe_url).toBe('')
    expect(listing.body.design.body[1].children[0].children[0].children.at(-1)).toMatchObject({ kind: 'Link', id: 'unsubscribe', href: '{{unsubscribe_url}}', text: 'Unsubscribe' })
    expect(listing.body.html).toContain('>Unsubscribe</a>')
    expect(listing.body.html).not.toContain('{{unsubscribe_url}}')
    const invite = await call('GET', starterPath('waitlist-invite'))
    expect(invite.body.defaults.unsubscribe_url).toBeUndefined()
    expect(invite.body.html).toContain('href="{{unsubscribe_url}}"')
    expect(invite.body.html).toContain('{{senderAddress}}')
  })

  test('refuses an id and a style it does not know', async () => {
    const { call } = appWith()
    const missing = await call('GET', starterPath('nope'))
    expect(missing.status).toBe(404)
    expect(missing.body.error).toMatchObject({ code: 'not_found', message: 'There is no template_starter with the id nope.' })
    const style = await call('GET', starterPath('welcome', '?style=neon'))
    expect(style.status).toBe(422)
    expect(style.body.error.code).toBe('validation_error')
    expect(style.body.error.message).toContain('style')
    expect(style.body.error.message).toContain('minimal')
  })
})

describe('where the starters are reached', () => {
  test('their REST paths sit beside the templates, where no template id can swallow them', async () => {
    const { call } = appWith()
    const starters = dashboardMethods().filter((method) => method.name.startsWith('templates.starter'))
    expect(starters.map((method) => [method.name, method.http.method, method.http.path, method.kind, method.scope])).toEqual([
      ['templates.starters', 'GET', '/v1/template-starters', 'query', 'templates:read'],
      ['templates.starter', 'GET', '/v1/template-starters/:id', 'query', 'templates:read'],
    ])
    for (const method of starters) expect(method.http.path.startsWith(`${API_PATHS.DASHBOARD_TEMPLATES}/`)).toBe(false)
    const list = await call('GET', '/v1/template-starters')
    expect(list.body.data[0].object).toBe('template_starter')
    const templates = await call('GET', API_PATHS.DASHBOARD_TEMPLATES)
    expect(templates.body.data[0].object).toBe('template')
    const one = await call('GET', '/v1/template-starters/welcome')
    expect(one.body).toMatchObject({ object: 'template_starter', id: 'welcome' })
    const underTemplates = await call('GET', `${API_PATHS.DASHBOARD_TEMPLATES}/starters`)
    expect(underTemplates.status).toBe(404)
    expect(underTemplates.body.error.message).toBe('There is no template with the id starters.')
  })

  test('they are in the OpenAPI document and are tools that only read', async () => {
    const { call } = appWith()
    const document = (await call('GET', API_PATHS.DASHBOARD_OPENAPI)).body
    expect(document.paths['/v1/template-starters'].get.operationId).toBe('templates.starters')
    expect(document.paths['/v1/template-starters'].get.parameters.map((parameter: any) => parameter.name).sort()).toEqual(['category', 'limit', 'offset', 'q'])
    expect(document.paths['/v1/template-starters/{id}'].get.operationId).toBe('templates.starter')
    expect(document.paths['/v1/template-starters/{id}'].get.parameters.map((parameter: any) => `${parameter.in}:${parameter.name}`).sort()).toEqual(['path:id', 'query:style'])
    expect(dashboardToolMethods().map((method) => method.name)).toEqual(expect.arrayContaining(['templates.starters', 'templates.starter']))
    const listed = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
    const tools = listed.body.result.tools.filter((tool: any) => tool.name.startsWith('templates_starter'))
    expect(tools.map((tool: any) => [tool.name, tool.annotations.readOnlyHint])).toEqual([
      ['templates_starters', true],
      ['templates_starter', true],
    ])
    const called = await call('POST', API_PATHS.DASHBOARD_MCP, {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'templates_starter', arguments: { id: 'welcome', style: 'soft' } },
    })
    expect(called.body.result.isError).toBe(false)
    expect(called.body.result.structuredContent).toMatchObject({ id: 'welcome', style: 'soft' })
  })

  test('a key that may only send cannot read them', async () => {
    const { call } = appWith()
    const sending = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    const refused = await call('GET', STARTERS, undefined, sending.body.token)
    expect(refused.status).toBe(403)
    const full = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Ops', access: 'full' })
    expect((await call('GET', STARTERS, undefined, full.body.token)).status).toBe(200)
    expect((await call('GET', starterPath('welcome'), undefined, full.body.token)).status).toBe(200)
  })
})

describe.each(Object.keys(STORES))('a template made from a starter on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('gets the design of the starter in its default style, its subject and its defaults', async () => {
    const { call } = linked()
    const starter = (await call('GET', starterPath('order-shipped'))).body
    const made = await call('POST', TEMPLATES, { name: 'Shipping notice', starter: 'order-shipped' })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({
      object: 'template',
      name: 'Shipping notice',
      alias: 'shipping-notice',
      status: 'draft',
      subject: 'Your order {{orderId}} has shipped',
      from: '',
      version: 0,
    })
    expect(made.body.design).toEqual(starter.design)
    expect(made.body.defaults).toEqual(starter.defaults)
    expect(made.body.defaults).toEqual({
      storeName: 'Northwind Supply',
      supportUrl: 'https://example.com/help/delivery',
      companyAddress: 'Northwind Supply, 128 Wharf Road, London N1 7GN',
      carrier: 'the carrier',
      eta: '3 to 5 business days',
      firstName: 'there',
    })
    expect([...made.body.variables].sort()).toEqual(starter.variables.map((variable: any) => variable.name).sort())
    expect(made.body.html).toContain('{{storeName}}')
    expect(made.body.html).toContain('href="{{trackingUrl}}"')
    expect(made.body.html).not.toContain('Northwind Supply')
    expect(made.body.text).toContain('Hi {{firstName}}, order {{orderId}} has left the warehouse')
    const read = await call('GET', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id: made.body.id }))
    expect(read.body).toEqual(made.body)
    expect((await call('GET', starterPath('order-shipped'))).body.design).toEqual(starter.design)
  })

  test('is drawn in the style that is asked for, and keeps a subject and defaults of its own', async () => {
    const { call } = linked()
    const classic = (await call('GET', starterPath('welcome', '?style=classic'))).body
    const made = await call('POST', TEMPLATES, {
      name: 'Hello',
      starter: 'welcome',
      style: 'classic',
      subject: 'Glad you are here, {{firstName}}',
      defaults: { firstName: 'friend' },
    })
    expect(made.status).toBe(200)
    expect(made.body.design).toEqual(classic.design)
    expect(made.body.design.style.backgroundColor).toBe('#F3EEE4')
    expect(made.body.subject).toBe('Glad you are here, {{firstName}}')
    expect(made.body.defaults).toEqual({ firstName: 'friend' })
    const plain = await call('POST', TEMPLATES, { name: 'Hello again', starter: 'welcome' })
    expect(plain.body.design.style.backgroundColor).toBe('#F4F4F7')
    expect(plain.body.text).toBe(made.body.text)
  })

  test('is a template built from blocks like any other: it is edited by block and refuses html', async () => {
    const { call } = linked()
    const made = await call('POST', TEMPLATES, { name: 'Code', starter: 'verify-code', style: 'dark' })
    const id = made.body.id
    const edited = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_EDIT, { id }), {
      operations: [{ op: 'update', id: 'headline', set: { text: 'Your sign-in code' } }],
    })
    expect(edited.status).toBe(200)
    expect(edited.body.text.startsWith('Your sign-in code')).toBe(true)
    expect(edited.body.design.body[0].children[0].children[0].children.at(-1)).toMatchObject({ id: 'headline', kind: 'Heading', text: 'Your sign-in code' })
    const written = await call('PATCH', fillPath(API_PATHS.DASHBOARD_TEMPLATE, { id }), { html: '<p>Mine</p>' })
    expect(written.status).toBe(422)
    expect(written.body.error.code).toBe('template_designed')
    const copy = await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE, { id }))
    expect(copy.body.design).toEqual(edited.body.design)
    expect(copy.body.defaults).toEqual(made.body.defaults)
  })

  test('refuses a starter beside a message of your own, a style without a starter, and what it does not know', async () => {
    const { call } = linked()
    const before = (await call('GET', TEMPLATES)).body.total
    const beside = 'starter: Leave design, html and text out when you send starter. A template made from a starter is built from the blocks of that starter.'
    const design = await call('POST', TEMPLATES, { name: 'Two', starter: 'welcome', design: { body: [{ kind: 'Text', text: 'Mine' }] } })
    expect({ status: design.status, code: design.body.error.code, message: design.body.error.message }).toEqual({ status: 422, code: 'validation_error', message: beside })
    const html = await call('POST', TEMPLATES, { name: 'Two', starter: 'welcome', html: '<p>Mine</p>' })
    expect({ status: html.status, message: html.body.error.message }).toEqual({ status: 422, message: beside })
    const text = await call('POST', TEMPLATES, { name: 'Two', starter: 'welcome', text: 'Mine' })
    expect({ status: text.status, message: text.body.error.message }).toEqual({ status: 422, message: beside })
    const alone = await call('POST', TEMPLATES, { name: 'Two', style: 'bold' })
    expect({ status: alone.status, code: alone.body.error.code, message: alone.body.error.message }).toEqual({
      status: 422,
      code: 'validation_error',
      message: 'style: A style is the look of a starter. Send starter with it, or leave style out.',
    })
    const styled = await call('POST', TEMPLATES, { name: 'Two', style: 'bold', design: { body: [] } })
    expect(styled.body.error.message.startsWith('style: ')).toBe(true)
    const unknown = await call('POST', TEMPLATES, { name: 'Two', starter: 'nope' })
    expect({ status: unknown.status, code: unknown.body.error.code, message: unknown.body.error.message }).toEqual({
      status: 422,
      code: 'validation_error',
      message: 'starter: There is no starter with the id nope. templates.starters lists the ones there are.',
    })
    const look = await call('POST', TEMPLATES, { name: 'Two', starter: 'welcome', style: 'neon' })
    expect(look.status).toBe(422)
    expect(look.body.error.message).toContain('style')
    const empty = await call('POST', TEMPLATES, { name: 'Two', starter: '' })
    expect(empty.status).toBe(422)
    expect(empty.body.error.message).toContain('starter')
    expect((await call('GET', TEMPLATES)).body.total).toBe(before)
    const blank = await call('POST', TEMPLATES, { name: 'Blank', html: '' })
    expect(blank.body).toMatchObject({ design: null, html: '', subject: '', defaults: {} })
  })

  test('sends with its defaults, and says which of its variables still need a value', async () => {
    const { call, api } = linked()
    const made = await call('POST', TEMPLATES, { name: 'Shipped', starter: 'order-shipped', style: 'modern' })
    await call('POST', fillPath(API_PATHS.DASHBOARD_TEMPLATE_PUBLISH, { id: made.body.id }))
    const letter = { from: 'Acme <hello@mail.example.com>', to: 'ada@example.com' }
    const bare = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, template: { id: 'shipped' } })
    expect(bare.status).toBe(422)
    expect(bare.body.error.code).toBe('template_variable_missing')
    expect(bare.body.error.message).toContain('orderId, trackingUrl')
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      template: { id: 'shipped', variables: { orderId: '1042', trackingUrl: 'https://example.com/track/1042', firstName: 'Ada' } },
    })
    expect(sent.status).toBe(200)
    expect(sent.body.subject).toBe('Your order 1042 has shipped')
    const mail = api.state.emails.at(-1)!.body
    const html = String(mail.html)
    expect(html).not.toContain('{{')
    expect(html).toContain('Hi Ada, order 1042 has left the warehouse')
    expect(html).toContain('Northwind Supply')
    expect(html).toContain('href="https://example.com/track/1042"')
    expect(html).toContain('href="https://example.com/help/delivery"')
    expect(html).toContain('background-color:#F2F1ED')
    expect(String(mail.text)).toContain('the carrier')
    expect(String(mail.text)).not.toContain('{{')
  })

  test('keeps the unsubscribe link of a starter under the name a broadcast fills for each contact', async () => {
    const { call, api } = linked()
    const template = await call('POST', TEMPLATES, { name: 'Invite', starter: 'waitlist-invite' })
    expect(template.body.variables).toContain('unsubscribe_url')
    expect(template.body.variables).not.toContain('unsubscribeUrl')
    expect(template.body.html).toContain('href="{{unsubscribe_url}}"')
    expect(template.body.defaults.unsubscribe_url).toBeUndefined()

    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Waitlist' })).body
    for (const email of ['ada@example.com', 'grace@example.com']) {
      expect((await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds: [audience.id] })).status).toBe(200)
    }
    const broadcast = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
      name: 'A place opened up',
      audienceId: audience.id,
      subject: 'Your invitation is ready',
      from: 'Acme <news@mail.example.com>',
      design: template.body.design,
    })
    expect(broadcast.status).toBe(200)
    expect(broadcast.body.html).toBe(template.body.html)
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: broadcast.body.id }))
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    const mails = api.state.emails.map((mail) => mail.body)
    expect(mails).toHaveLength(2)
    const links = mails.map((mail) => (mail.headers as Record<string, string>)['List-Unsubscribe']!.slice(1, -1))
    expect(new Set(links).size).toBe(2)
    for (const [index, mail] of mails.entries()) {
      const html = String(mail.html)
      expect(links[index]!.startsWith('https://api.opensend.test/v1/unsubscribe/')).toBe(true)
      expect(html).toContain(`href="${links[index]}"`)
      expect(html).not.toContain('{{unsubscribe_url}}')
      expect(html.split('/v1/unsubscribe/')).toHaveLength(2)
      expect(html.endsWith('</table></body></html>')).toBe(true)
      expect(String(mail.text)).toContain(`Unsubscribe ${links[index]}`)
    }
  })
})

describe('the starter example in the templates guide', () => {
  const AsyncFunction = Object.getPrototypeOf(async () => undefined).constructor as new (
    ...args: string[]
  ) => (...args: unknown[]) => Promise<unknown>

  test('lists the starters of a category and makes a template from one, as it is printed', async () => {
    const world = await docsWorld()
    const kept = globalThis.fetch
    const previous = { key: process.env.OPENSEND_API_KEY, url: process.env.OPENSEND_API_URL }
    const logged: unknown[][] = []
    const source = new Bun.Transpiler({ loader: 'ts' }).transformSync(
      readFileSync(docsSnippetPath(DASHBOARD_DOCS_SNIPPET_FILES.templateStarter), 'utf8'),
    )
    const body = `${source.replace(/^import[^\n]*\n/gm, '')}\nreturn template`
    process.env.OPENSEND_API_KEY = world.key
    process.env.OPENSEND_API_URL = DASHBOARD_DOCS_API_URL
    globalThis.fetch = world.through(false) as typeof fetch
    try {
      const template = (await new AsyncFunction('console', ...Object.keys(sdk), body)(
        { log: (...args: unknown[]) => void logged.push(args) },
        ...Object.values(sdk),
      )) as any
      expect(logged).toEqual([
        [
          8,
          'Your order {{orderId}} has shipped',
          {
            storeName: 'Northwind Supply',
            supportUrl: 'https://example.com/help/delivery',
            companyAddress: 'Northwind Supply, 128 Wharf Road, London N1 7GN',
            carrier: 'the carrier',
            eta: '3 to 5 business days',
            firstName: 'there',
          },
        ],
      ])
      expect(template).toMatchObject({ object: 'template', name: 'Shipping notice', alias: 'shipping-notice', status: 'draft' })
      expect(template.design.style.backgroundColor).toBe('#F2F1ED')
      expect(template.html).toContain('href="{{trackingUrl}}"')
    } finally {
      globalThis.fetch = kept
      process.env.OPENSEND_API_KEY = previous.key
      process.env.OPENSEND_API_URL = previous.url
    }
  })
})
