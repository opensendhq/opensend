import { beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import * as sdk from '@open-send/sdk'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_BODY_MAX, DASHBOARD_TEMPLATE_VARIABLES_MAX, DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import { DASHBOARD_BROADCAST_FILLED_KEYS } from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_DESIGN_BODY_SELECTOR,
  DASHBOARD_DESIGN_DARK_MEDIA,
  DASHBOARD_DESIGN_DARK_PROPERTIES,
  DASHBOARD_DESIGN_ID,
  DASHBOARD_DESIGN_IMAGE_PLACEHOLDER,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_LINK_PLACEHOLDER,
  DASHBOARD_DESIGN_WHOLE_SLOT,
} from '#api/constants/dashboard-design'
import { DASHBOARD_DOCS_API_URL, DASHBOARD_DOCS_SNIPPET_FILES } from '#api/constants/dashboard-docs-world'
import { DASHBOARD_VARIABLE_MAX } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_STARTER_BORDER_SIDES,
  DASHBOARD_STARTER_CATEGORY_ORDER,
  DASHBOARD_STARTER_STYLE_DESCRIPTIONS,
  DASHBOARD_STARTER_STYLE_ORDER,
  DASHBOARD_STARTER_STYLES,
} from '#api/constants/dashboard-starter-kit'
import { DASHBOARD_STARTER_SPECS } from '#api/constants/dashboard-starter-specs'
import {
  DASHBOARD_STARTER_STYLE_DARK,
  DASHBOARD_STARTER_STYLE_TOKENS,
} from '#api/constants/dashboard-starter-styles'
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
import { starterDesign, starterDrawing, starterNightTokens } from '#api/lib/dashboard/starter-build'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { docsSnippetPath } from '#api/testing/docs-reference'
import { docsWorld } from '#api/testing/docs-world'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignLooks,
} from '#api/types/interfaces/dashboard-design'
import type {
  DashboardStarterStylePalette,
  DashboardStarterStyleTokens,
} from '#api/types/interfaces/dashboard-starters'
import type { DashboardStarterStyle } from '#api/types/types/dashboard-starters'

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
  commerce: 11,
  notify: 4,
  marketing: 6,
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

const BROADCASTS = API_PATHS.DASHBOARD_BROADCASTS
const HEX = /^#[0-9A-F]{6}$/
const BORDER = /^(\d+px (?:solid|double)) (#[0-9A-F]{6})$/
const BORDER_TOKENS: Set<keyof DashboardStarterStylePalette> = new Set(['cardBorder', 'mastheadRule', 'strongRule', 'panelEdge'])
const PALETTE_KEYS = Object.keys(DASHBOARD_STARTER_STYLE_DARK[DASHBOARD_STARTER_STYLES.MINIMAL]) as (keyof DashboardStarterStylePalette)[]
const BODY_TEXT = 4.5
const LARGE_TEXT = 3
const MODES: (keyof DashboardDesignLooks & keyof DashboardDesign)[] = ['style', 'dark']
const DARK_CLASS = / class="r-[A-Za-z0-9_-]+"/g
const SCHEME_METAS = /<meta name="(?:color-scheme|supported-color-schemes)" content="light dark"\/>/g
const DARK_SHEET = /<style>@media \(prefers-color-scheme: dark\)\{.*?\}\}<\/style>/

const channel = (value: number): number => {
  const share = value / 255
  return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
}

const luminance = (hex: string): number => {
  const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16))
  return 0.2126 * channel(red!) + 0.7152 * channel(green!) + 0.0722 * channel(blue!)
}

const contrast = (ink: string, ground: string): number => {
  const [lighter, darker] = [luminance(ink), luminance(ground)].sort((first, second) => second - first)
  return (lighter! + 0.05) / (darker! + 0.05)
}

const looksOf = (style: DashboardStarterStyle): [string, DashboardStarterStyleTokens][] => [
  ['light', DASHBOARD_STARTER_STYLE_TOKENS[style]],
  ['dark', starterNightTokens(style)],
]

const pairsOf = (tokens: DashboardStarterStyleTokens) => {
  const head = tokens.hero || tokens.card
  const cell = tokens.panelFill || tokens.card
  const surface = tokens.hero || tokens.panelFill || tokens.card
  const foot = tokens.footerInCard ? tokens.card : tokens.page
  return [
    { name: 'the headline', ink: tokens.hero ? tokens.heroText : tokens.text, ground: head, least: LARGE_TEXT },
    { name: 'the label of a button', ink: tokens.buttonText, ground: tokens.button, least: LARGE_TEXT },
    { name: 'the eyebrow', ink: tokens.eyebrowColor, ground: head, least: BODY_TEXT },
    { name: 'the wordmark', ink: tokens.brandColor, ground: head, least: BODY_TEXT },
    { name: 'a lead and a title', ink: tokens.text, ground: tokens.card, least: BODY_TEXT },
    { name: 'body text', ink: tokens.body, ground: tokens.card, least: BODY_TEXT },
    { name: 'muted text', ink: tokens.muted, ground: tokens.card, least: BODY_TEXT },
    { name: 'a link and a number', ink: tokens.accent, ground: tokens.card, least: BODY_TEXT },
    { name: 'the label of a detail', ink: tokens.labelColor, ground: cell, least: BODY_TEXT },
    { name: 'the value of a detail', ink: tokens.valueColor, ground: cell, least: BODY_TEXT },
    { name: 'a code and a day', ink: tokens.hero ? tokens.heroText : tokens.text, ground: surface, least: BODY_TEXT },
    { name: 'the detail of a date', ink: tokens.hero ? tokens.heroText : tokens.muted, ground: surface, least: BODY_TEXT },
    { name: 'the month of a date', ink: tokens.hero ? tokens.heroText : tokens.accent, ground: surface, least: BODY_TEXT },
    { name: 'the text of a callout', ink: tokens.hero ? tokens.heroText : tokens.body, ground: surface, least: BODY_TEXT },
    { name: 'the footer', ink: tokens.subtle, ground: foot, least: BODY_TEXT },
  ]
}

const inksOf = (design: DashboardDesign, mode: keyof DashboardDesignLooks & keyof DashboardDesign) => {
  const found: { id: string; ink: string; ground: string; least: number }[] = []
  const walk = (blocks: DashboardDesignBlock[], ground: string): void => {
    for (const block of blocks) {
      const look = block[mode] ?? {}
      const here = typeof look.backgroundColor === 'string' ? look.backgroundColor : ground
      if (block.text !== undefined) {
        const large = block.kind === DASHBOARD_DESIGN_KINDS.HEADING || block.kind === DASHBOARD_DESIGN_KINDS.BUTTON
        found.push({ id: block.id, ink: String(look.color), ground: here, least: large ? LARGE_TEXT : BODY_TEXT })
      }
      walk(block.children ?? [], here)
    }
  }
  walk(design.body, String(design[mode]?.backgroundColor))
  return found
}

const withoutDark = (design: DashboardDesign): DashboardDesign => {
  const plain = (blocks: DashboardDesignBlock[]): DashboardDesignBlock[] =>
    blocks.map(({ dark: _dark, children, ...block }) => ({ ...block, ...(children ? { children: plain(children) } : {}) }))
  const { dark: _dark, ...page } = design
  return { ...page, body: plain(design.body) }
}

const lightOnly = (html: string): string => html.replace(DARK_CLASS, '').replace(SCHEME_METAS, '').replace(DARK_SHEET, '')

const slotsLeft = (...texts: string[]): string[] =>
  [...new Set(texts.flatMap((text) => slotsIn(text)))].filter((name) => !DASHBOARD_BROADCAST_FILLED_KEYS.includes(name)).sort()

const lineColours = (block: DashboardDesignBlock): string[] => [
  ...new Set(
    DASHBOARD_STARTER_BORDER_SIDES.flatMap((side) => {
      const colour = BORDER.exec(String(block.style?.[side] ?? ''))?.[2]
      return colour ? [colour] : []
    }),
  ),
]

const outline = (blocks: DashboardDesignBlock[]): unknown[] =>
  blocks.map((block) => [block.id, block.kind, outline(block.children ?? [])])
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

const linked = (appUrl?: string) => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const base = dashboardPorts()
  const platform = dashboardPlatform(LINKED, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, LINKED),
    apiUrl: 'https://api.opensend.test',
    sign: (value) => signedWith(LINKED.AUTH_SECRET ?? '', value),
    ...(appUrl ? { appUrl } : {}),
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
  test('there are 69 of them in 13 categories, each with an id of its own', () => {
    expect(DASHBOARD_STARTER_SPECS).toHaveLength(69)
    expect(new Set(DASHBOARD_STARTER_SPECS.map((spec) => spec.slug)).size).toBe(69)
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

  test('no sentence of a starter puts "a" or "an" before a value, which may start with either sound', () => {
    for (const spec of DASHBOARD_STARTER_SPECS) {
      const found = JSON.stringify(spec).match(/\ban? \{\{[^}]+\}\}/gi)
      expect({ slug: spec.slug, found }).toEqual({ slug: spec.slug, found: null })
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
    expect(drawings).toHaveLength(69 * 6)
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

  test('each style has dark colours beside its light ones, set where they are set, and a line keeps its width and its kind', () => {
    expect(PALETTE_KEYS.length).toBeGreaterThan(20)
    for (const style of DASHBOARD_STARTER_STYLE_ORDER) {
      const night = DASHBOARD_STARTER_STYLE_DARK[style]
      expect({ style, keys: Object.keys(night).sort() }).toEqual({ style, keys: [...PALETTE_KEYS].sort() })
      for (const key of PALETTE_KEYS) {
        const light = DASHBOARD_STARTER_STYLE_TOKENS[style][key]
        const dark = night[key]
        expect({ style, key, set: dark !== '' }).toEqual({ style, key, set: light !== '' })
        if (dark === '') continue
        const line = BORDER_TOKENS.has(key)
        expect({ style, key, fits: (line ? BORDER : HEX).test(dark) }).toEqual({ style, key, fits: true })
        if (line) expect({ style, key, line: BORDER.exec(dark)?.[1] }).toEqual({ style, key, line: BORDER.exec(light)?.[1] })
      }
    }
  })

  test('every pair of text and ground a style draws can be read, in light and in dark: 4.5 to 1, and 3 to 1 for a headline and the label of a button', () => {
    const unreadable: string[] = []
    for (const style of DASHBOARD_STARTER_STYLE_ORDER) {
      for (const [mode, tokens] of looksOf(style)) {
        for (const pair of pairsOf(tokens)) {
          const ratio = contrast(pair.ink, pair.ground)
          if (ratio < pair.least) unreadable.push(`${style} in ${mode}: ${pair.name}, ${pair.ink} on ${pair.ground}, ${ratio.toFixed(2)} to 1`)
        }
      }
    }
    expect(unreadable).toEqual([])
  })

  test('every text of every starter in every style can be read on what it stands on, in light and in dark', () => {
    const unreadable: string[] = []
    let read = 0
    for (const { spec, style, name } of drawings) {
      const design = starterDesign(spec, style)
      for (const mode of MODES) {
        for (const ink of inksOf(design, mode)) {
          read += 1
          const ratio = contrast(ink.ink, ink.ground)
          if (!(ratio >= ink.least)) unreadable.push(`${name} in ${mode}: ${ink.id}, ${ink.ink} on ${ink.ground}, ${ratio.toFixed(2)} to 1`)
        }
      }
    }
    expect(read).toBeGreaterThan(drawings.length * 2 * 10)
    expect(unreadable).toEqual([])
  })

  test('dark mode draws the same blocks, and the lines of each block in one colour, since a block takes one borderColor', () => {
    for (const { spec, style, name } of drawings) {
      const day = starterDrawing(spec, DASHBOARD_STARTER_STYLE_TOKENS[style])
      const night = starterDrawing(spec, starterNightTokens(style))
      expect({ name, blocks: outline(night.body) }).toEqual({ name, blocks: outline(day.body) })
      const mixed = everyBlock(night.body).filter((block) => lineColours(block).length > 1).map((block) => block.id)
      expect({ name, mixed }).toEqual({ name, mixed: [] })
      const twins = everyBlock(night.body)
      for (const [index, block] of everyBlock(starterDesign(spec, style).body).entries()) {
        const twin = twins[index]!
        expect({ name, id: block.id, dark: block.dark ?? {} }).toEqual({
          name,
          id: twin.id,
          dark: {
            ...(block.style?.color === undefined ? {} : { color: twin.style?.color }),
            ...(block.style?.backgroundColor === undefined ? {} : { backgroundColor: twin.style?.backgroundColor }),
            ...(lineColours(block).length === 0 ? {} : { borderColor: lineColours(twin)[0] }),
          },
        })
      }
    }
  })

  test('every starter carries its dark colours: the page, each block that sets a colour, and the rules its HTML gives a reader in dark mode', async () => {
    for (const { spec, style, name } of drawings) {
      const design = starterDesign(spec, style)
      expect({ name, page: Object.keys(design.dark ?? {}).sort() }).toEqual({ name, page: ['backgroundColor', 'color'] })
      const darkened = everyBlock(design.body).filter((block) => block.dark !== undefined)
      expect(darkened.length).toBeGreaterThan(5)
      for (const block of darkened) {
        expect({ name, id: block.id, taken: Object.keys(block.dark ?? {}).filter((property) => !DASHBOARD_DESIGN_DARK_PROPERTIES.includes(property)) }).toEqual({ name, id: block.id, taken: [] })
      }
      const { html } = await compileDesign(design)
      expect(html).toContain('<meta name="color-scheme" content="light dark"/>')
      expect(html).toContain('<meta name="supported-color-schemes" content="light dark"/>')
      const sheet = html.slice(html.indexOf(DASHBOARD_DESIGN_DARK_MEDIA))
      expect(sheet.startsWith(`${DASHBOARD_DESIGN_DARK_MEDIA}{${DASHBOARD_DESIGN_BODY_SELECTOR}{background-color:${design.dark?.backgroundColor}!important}`)).toBe(true)
      expect(html).toContain(`<td style="background-color:${design.style?.backgroundColor}">`)
      const missing = darkened.filter((block) => !sheet.includes(`.r-${block.id}{`) || !html.includes(`class="r-${block.id}"`)).map((block) => block.id)
      expect({ name, missing }).toEqual({ name, missing: [] })
    }
  })

  test('the dark colours change nothing for a reader in light mode', async () => {
    for (const { spec, style, name } of drawings) {
      const design = starterDesign(spec, style)
      expect({ name, design: withoutDark(design) }).toEqual({ name, design: starterDrawing(spec, DASHBOARD_STARTER_STYLE_TOKENS[style]) })
      const [both, light] = await Promise.all([compileDesign(design), compileDesign(withoutDark(design))])
      expect(light.html).not.toContain(DASHBOARD_DESIGN_DARK_MEDIA)
      expect({ name, html: lightOnly(both.html) }).toEqual({ name, html: light.html })
      expect({ name, text: both.text }).toEqual({ name, text: light.text })
    }
  })

  test('the style named dark looks the same in both modes', () => {
    const style = DASHBOARD_STARTER_STYLES.DARK
    for (const key of PALETTE_KEYS) {
      expect({ key, dark: DASHBOARD_STARTER_STYLE_DARK[style][key] }).toEqual({ key, dark: DASHBOARD_STARTER_STYLE_TOKENS[style][key] })
    }
    for (const spec of DASHBOARD_STARTER_SPECS) {
      const design = starterDesign(spec, style)
      expect({ dark: design.dark }).toEqual({ dark: { color: String(design.style?.color), backgroundColor: String(design.style?.backgroundColor) } })
      for (const block of everyBlock(design.body)) {
        expect({ slug: spec.slug, id: block.id, color: block.dark?.color, backgroundColor: block.dark?.backgroundColor }).toEqual({
          slug: spec.slug,
          id: block.id,
          color: block.style?.color,
          backgroundColor: block.style?.backgroundColor,
        })
        if (block.dark?.borderColor !== undefined) expect(lineColours(block)).toEqual([String(block.dark.borderColor)])
      }
    }
  })
})

describe('the list of starters', () => {
  test('answers a page of them like any other list, and all of them when asked', async () => {
    const { call } = appWith()
    const first = await call('GET', STARTERS)
    expect(first.status).toBe(200)
    expect({ object: first.body.object, total: first.body.total, hasMore: first.body.hasMore, length: first.body.data.length }).toEqual({
      object: 'list',
      total: 69,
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
    expect({ length: last.body.data.length, hasMore: last.body.hasMore, total: last.body.total }).toEqual({ length: 9, hasMore: false, total: 69 })
  })

  test('filters by category and by a text in the name or the description', async () => {
    const { call } = appWith()
    const marketing = await call('GET', `${STARTERS}?category=marketing`)
    expect(marketing.body.data.map((starter: any) => starter.id)).toEqual(['newsletter', 'product-announcement', 'abandoned-cart', 'win-back', 'announcement', 'waitlist-invite'])
    expect(marketing.body.total).toBe(6)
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
    expect(mailings.map((starter: any) => starter.id).sort()).toEqual(['abandoned-cart', 'announcement', 'fundraising-appeal', 'meetup-announcement', 'new-listing-match', 'newsletter', 'open-house-invitation', 'waitlist-invite', 'win-back'])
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

  test('leaves a picture with no default as its variable, fills a link from its default, and leaves an empty link as nothing to follow', async () => {
    const { call } = appWith()
    const release = await call('GET', starterPath('product-announcement'))
    expect(release.body.html).toContain('src="{{heroImage}}"')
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

  test('loads the fonts we host that the look of a starter names, from the address of the app', async () => {
    const font = 'https://app.opensend.test/fonts/inter.woff2'
    const { call } = linked('https://app.opensend.test/')
    const drawn = (await call('GET', starterPath('welcome', '?style=modern'))).body
    expect(drawn.design.fonts).toEqual([expect.objectContaining({ family: 'Inter', url: font, format: 'woff2' })])
    const made = await call('POST', TEMPLATES, { name: 'Modern welcome', starter: 'welcome', style: 'modern' })
    expect(made.status).toBe(200)
    expect(made.body.design.fonts).toEqual(drawn.design.fonts)
    expect(made.body.html).toContain(font)
    const classic = await call('POST', TEMPLATES, { name: 'Classic welcome', starter: 'welcome', style: 'classic' })
    expect((classic.body.design.fonts ?? []).map((one: any) => one.family)).not.toContain('Inter')
    const bare = linked()
    const plain = await bare.call('POST', TEMPLATES, { name: 'Modern welcome', starter: 'welcome', style: 'modern' })
    expect(plain.body.design.fonts).toBeUndefined()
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

describe('a broadcast made from a starter', () => {
  test('every starter in every style makes one, with each variable a broadcast cannot fill written out and its dark colours kept', async () => {
    const { call } = appWith()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Everyone' })).body
    for (const { spec, style, name } of drawings) {
      const made = await call('POST', BROADCASTS, { name, audienceId: audience.id, starter: spec.slug, style })
      expect({ name, status: made.status }).toEqual({ name, status: 200 })
      const broadcast = made.body
      expect(broadcast.subject.trim()).not.toBe('')
      expect({ name, left: slotsLeft(broadcast.subject, broadcast.html, broadcast.text, broadcast.design.preview ?? '') }).toEqual({ name, left: [] })
      const kept = spec.variables.map((variable) => variable.name).filter((each) => DASHBOARD_BROADCAST_FILLED_KEYS.includes(each))
      const slots = slotsIn(`${broadcast.subject} ${broadcast.html} ${broadcast.text}`)
      expect({ name, lost: kept.filter((each) => !slots.includes(each)) }).toEqual({ name, lost: [] })
      const checked = designInput.safeParse(broadcast.design)
      expect({ name, problems: checked.success ? [] : checked.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`) }).toEqual({ name, problems: [] })
      expect(broadcast.html).toContain(DASHBOARD_DESIGN_DARK_MEDIA)
      expect({ name, dark: broadcast.design.dark }).toEqual({ name, dark: starterDesign(spec, style).dark })
    }
  })

  test('the two fields reach REST, the OpenAPI document and MCP from the one declaration', async () => {
    const { call } = appWith()
    const document = (await call('GET', API_PATHS.DASHBOARD_OPENAPI)).body
    const schema = document.paths[BROADCASTS].post.requestBody.content['application/json'].schema
    expect(Object.keys(schema.properties)).toEqual(expect.arrayContaining(['starter', 'style']))
    expect(schema.required ?? []).not.toContain('starter')
    const listed = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
    const tool = listed.body.result.tools.find((each: any) => each.name === 'broadcasts_create')
    expect(Object.keys(tool.inputSchema.properties)).toEqual(expect.arrayContaining(['starter', 'style']))
    expect(tool.inputSchema.properties.starter.description).toContain('templates.starters')
  })
})

describe.each(Object.keys(STORES))('a broadcast made from a starter on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('gets the blocks and the dark colours of the starter, with its subject and every variable it cannot fill written out', async () => {
    const { call } = linked()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    const starter = (await call('GET', starterPath('product-announcement'))).body
    const made = await call('POST', BROADCASTS, { name: 'Release notes', audienceId: audience.id, starter: 'product-announcement' })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({
      object: 'broadcast',
      name: 'Release notes',
      status: 'draft',
      subject: 'Changelog, August 2026: Faster search, shared labels, quieter notifications',
    })
    expect(made.body.design.style).toEqual(starter.design.style)
    expect(made.body.design.dark).toEqual(starter.design.dark)
    expect(outline(made.body.design.body)).toEqual(outline(starter.design.body))
    expect(made.body.html).toContain(`src="${DASHBOARD_DESIGN_IMAGE_PLACEHOLDER}"`)
    expect(made.body.html).toContain('href="https://example.com/email-preferences"')
    expect(made.body.html).toContain(`href="${DASHBOARD_DESIGN_LINK_PLACEHOLDER}"`)
    expect(made.body.html).not.toContain('{{')
    expect(made.body.html).toContain(DASHBOARD_DESIGN_DARK_MEDIA)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))).body).toEqual(made.body)

    const note = await call('POST', BROADCASTS, { name: 'A note', audienceId: audience.id, starter: 'announcement', style: 'soft' })
    expect(note.status).toBe(200)
    expect(note.body.subject).toBe('Subject line')
    expect(note.body.design.style.backgroundColor).toBe(DASHBOARD_STARTER_STYLE_TOKENS.soft.page)
    const blocks = new Map(everyBlock(note.body.design.body).map((block: DashboardDesignBlock) => [block.id, block]))
    expect(blocks.get('headline')?.text).toBe("Hello, I'm Your name")
    expect(note.body.text).toContain('Hi there,')
    expect(note.body.text).toContain('Your message')
    expect(note.body.html).toContain('href="{{unsubscribe_url}}"')
    expect(slotsIn(`${note.body.subject} ${note.body.html} ${note.body.text}`)).toEqual(['unsubscribe_url'])
    const listing = await call('POST', BROADCASTS, { name: 'Homes', audienceId: audience.id, starter: 'new-listing-match' })
    expect(listing.body.html).toContain(`src="${DASHBOARD_DESIGN_IMAGE_PLACEHOLDER}"`)
    expect(listing.body.html).toContain('href="{{unsubscribe_url}}"')
  })

  test('keeps a property of the workspace as a variable, takes a subject of its own and fills both for each contact', async () => {
    const { call, api } = linked()
    expect((await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'firstName', fallback: 'friend' })).status).toBe(200)
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'New people' })).body
    expect((await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.com', firstName: 'Ada', audienceIds: [audience.id], properties: { firstName: 'Ada' } })).status).toBe(200)
    expect((await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'grace@example.com', audienceIds: [audience.id] })).status).toBe(200)
    const made = await call('POST', BROADCASTS, {
      name: 'Welcome',
      audienceId: audience.id,
      starter: 'welcome',
      subject: 'A warm hello, {{first_name}}',
      from: 'Acme <news@mail.example.com>',
    })
    expect(made.status).toBe(200)
    expect(made.body.subject).toBe('A warm hello, {{first_name}}')
    expect(made.body.text).toContain('Hey {{firstName}},')
    expect(made.body.text).toContain(`Welcome to ${PRODUCT_NAME}`)
    expect(made.body.text).toContain('Or paste this link into your browser: Get started link')
    expect(slotsIn(made.body.html)).toEqual(['firstName'])
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }))
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    const mails = new Map(api.state.emails.map((mail) => [String(mail.body.to), mail.body]))
    expect(String(mails.get('ada@example.com')?.subject)).toBe('A warm hello, Ada')
    expect(String(mails.get('ada@example.com')?.text)).toContain('Hey Ada,')
    expect(String(mails.get('grace@example.com')?.subject)).toBe('A warm hello,')
    expect(String(mails.get('grace@example.com')?.text)).toContain('Hey friend,')
    for (const mail of mails.values()) {
      const html = String(mail.html)
      const link = (mail.headers as Record<string, string>)['List-Unsubscribe']!.slice(1, -1)
      expect(html).not.toContain('{{')
      expect(String(mail.text)).not.toContain('{{')
      expect(html).toContain(`href="${link}"`)
      expect(html).toContain(DASHBOARD_DESIGN_DARK_MEDIA)
    }
  })

  test('refuses a starter beside a message of its own, a style without a starter, and what it does not know', async () => {
    const { call } = linked()
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Nobody yet' })).body
    const before = (await call('GET', BROADCASTS)).body.total
    const draft = { name: 'Two', audienceId: audience.id }
    const beside = 'starter: Leave design, html and text out when you send starter. A broadcast made from a starter is built from the blocks of that starter.'
    for (const own of [{ design: { body: [{ kind: 'Text', text: 'Mine' }] } }, { html: '<p>Mine</p>' }, { text: 'Mine' }]) {
      const refused = await call('POST', BROADCASTS, { ...draft, starter: 'welcome', ...own })
      expect({ status: refused.status, code: refused.body.error.code, message: refused.body.error.message }).toEqual({ status: 422, code: 'validation_error', message: beside })
    }
    const alone = await call('POST', BROADCASTS, { ...draft, style: 'bold' })
    expect({ status: alone.status, code: alone.body.error.code, message: alone.body.error.message }).toEqual({
      status: 422,
      code: 'validation_error',
      message: 'style: A style is the look of a starter. Send starter with it, or leave style out.',
    })
    const unknown = await call('POST', BROADCASTS, { ...draft, starter: 'nope' })
    expect({ status: unknown.status, code: unknown.body.error.code, message: unknown.body.error.message }).toEqual({
      status: 422,
      code: 'validation_error',
      message: 'starter: There is no starter with the id nope. templates.starters lists the ones there are.',
    })
    const look = await call('POST', BROADCASTS, { ...draft, starter: 'welcome', style: 'neon' })
    expect(look.status).toBe(422)
    expect(look.body.error.message).toContain('style')
    expect((await call('GET', BROADCASTS)).body.total).toBe(before)
  })
})

describe('the starter examples in the guides', () => {
  const AsyncFunction = Object.getPrototypeOf(async () => undefined).constructor as new (
    ...args: string[]
  ) => (...args: unknown[]) => Promise<unknown>

  const ranAsPrinted = async (file: string, made: string) => {
    const world = await docsWorld()
    const kept = globalThis.fetch
    const previous = { key: process.env.OPENSEND_API_KEY, url: process.env.OPENSEND_API_URL }
    const logged: unknown[][] = []
    const source = new Bun.Transpiler({ loader: 'ts' }).transformSync(readFileSync(docsSnippetPath(file), 'utf8'))
    const body = `${source.replace(/^import[^\n]*\n/gm, '')}\nreturn ${made}`
    process.env.OPENSEND_API_KEY = world.key
    process.env.OPENSEND_API_URL = DASHBOARD_DOCS_API_URL
    globalThis.fetch = world.through(false) as typeof fetch
    try {
      const result = (await new AsyncFunction('console', ...Object.keys(sdk), body)(
        { log: (...args: unknown[]) => void logged.push(args) },
        ...Object.values(sdk),
      )) as any
      return { result, logged }
    } finally {
      globalThis.fetch = kept
      for (const [name, value] of Object.entries({ OPENSEND_API_KEY: previous.key, OPENSEND_API_URL: previous.url })) {
        if (value === undefined) delete process.env[name]
        else process.env[name] = value
      }
    }
  }

  test('the broadcasts guide makes a broadcast from a starter, as it is printed', async () => {
    const { result: broadcast, logged } = await ranAsPrinted(DASHBOARD_DOCS_SNIPPET_FILES.broadcastStarter, 'broadcast')
    expect(logged).toEqual([['Changelog, August 2026: Faster search, shared labels, quieter notifications', 'draft']])
    expect(broadcast).toMatchObject({ object: 'broadcast', name: 'August changelog', status: 'draft' })
    expect(broadcast.design.style.backgroundColor).toBe(DASHBOARD_STARTER_STYLE_TOKENS.dark.page)
    expect(broadcast.html).toContain(DASHBOARD_DESIGN_DARK_MEDIA)
    expect(slotsLeft(broadcast.subject, broadcast.html, broadcast.text)).toEqual([])
  })

  test('the templates guide lists the starters of a category and makes a template from one, as it is printed', async () => {
    const { result: template, logged } = await ranAsPrinted(DASHBOARD_DOCS_SNIPPET_FILES.templateStarter, 'template')
    expect(logged).toEqual([
      [
        11,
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
  })
})
