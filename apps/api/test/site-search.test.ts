import { APP_PATHS } from '#api/constants/app-paths'
import { API_PATHS } from '#api/constants/api-paths'
import { mcpAddressOf, resourceMetadataAddressOf } from '#api/constants/mcp-address'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const SITE_FOLDER = join(REPO, 'apps/web')
const PUBLIC_HEADERS = join(SITE_FOLDER, 'public/_headers')
const SITE_FILES_SCRIPT = join(PRODUCT_CODE, 'scripts/site-files.ts')

const SITE = 'https://site.example'
const API = 'https://api.example'

const MENU_ROW_MAX = 46
const MENU_CARD_MAX = 36
const GUIDE_DESCRIPTION_MIN = 100
const CUT = '...'
const HEADER_RULES_MAX = 100
const HEADER_LINE_MAX = 2000
const OWN_COPY_ELSEWHERE = ['/docs', '/templates', '/blog', '/changelog']

const SITE_SCRIPT = `
import { HOMEPAGE_SITE_GROUP_KINDS, HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import { homepageMenuLine } from '@/lib/homepage-site'
import { SITE_META_COPY, SITE_META_COPY_MAX, SITE_META_COPY_MIN } from '@/constants/site-meta-copy'
import { DOCS_NAV_PAGES } from '@/constants/docs-nav'
import { DOCS_PAGES } from '@/constants/docs-pages'
import { SHARE_CARD_LEDE_MAX } from '@/constants/site-share'
import { siteDescriptionWithin } from '@/lib/site-description'
import { siteApiCatalog, siteHeaderLines, siteHeaderRules } from '@/lib/site-headers'
import { shareCards } from '@/lib/site-share'
import { SITE_LLMS_LINK } from '@/constants/site-headers'
const shown = (link) => ({ title: link.title(), line: homepageMenuLine(link) })
const head = ({ slug, title, lede, meta }) => ({ slug, title, lede, meta })
console.log(JSON.stringify({
  rows: HOMEPAGE_SITE_MENUS.flatMap((menu) =>
    menu.groups
      .filter((group) => !group.kind || group.kind === HOMEPAGE_SITE_GROUP_KINDS.ROWS)
      .flatMap((group) => group.links.map(shown)),
  ),
  cards: HOMEPAGE_SITE_MENUS.flatMap((menu) => menu.cards.map(shown)),
  copies: Object.entries(SITE_META_COPY).map(([path, copy]) => ({
    path,
    title: copy.title?.() ?? null,
    description: copy.description(),
  })),
  copyMin: SITE_META_COPY_MIN,
  copyMax: SITE_META_COPY_MAX,
  heads: DOCS_NAV_PAGES.map(head),
  guides: DOCS_PAGES.map(head),
  guideDescriptions: DOCS_NAV_PAGES.map((page) => ({
    slug: page.slug,
    title: page.meta?.title ?? page.title,
    description: siteDescriptionWithin(page.meta?.description ?? page.lede),
  })),
  shareLedes: shareCards().map((card) => ({ path: card.path, lede: card.lede })),
  shareMax: SHARE_CARD_LEDE_MAX,
  within: {
    short: siteDescriptionWithin('A short line.'),
    sentences: siteDescriptionWithin('One sentence that says what the page is for and who would read it all. ' + 'Another that adds a detail. '.repeat(8)),
    long: siteDescriptionWithin('word '.repeat(80)),
  },
  rules: siteHeaderRules(${JSON.stringify(SITE)}),
  lines: siteHeaderLines(${JSON.stringify(SITE)}),
  catalog: siteApiCatalog(${JSON.stringify(SITE)}, ${JSON.stringify(API)}),
  llms: SITE_LLMS_LINK,
}))`

type Line = { title: string; line: string }
type Copy = { path: string; title: string | null; description: string }
type Head = { slug: string; title: string; lede: string; meta?: Record<string, string> }
type Described = { slug: string; title: string; description: string }
type Target = { href: string; type: string; title?: string }
type Linked = { anchor: string } & Record<string, Target[]>
type Site = {
  rows: Line[]
  cards: Line[]
  copies: Copy[]
  copyMin: number
  copyMax: number
  heads: Head[]
  guides: Head[]
  guideDescriptions: Described[]
  shareLedes: { path: string; lede: string }[]
  shareMax: number
  within: { short: string; sentences: string; long: string }
  rules: { path: string; headers: string[] }[]
  lines: string[]
  catalog: { linkset: Linked[] }
  llms: { rel: string; type: string; href: string }
}

const readSite = (): Site => {
  const run = Bun.spawnSync(['bun', '-e', SITE_SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString())
}

const site = readSite()
const pages = JSON.parse(
  readFileSync(join(SITE_FOLDER, 'prerender-routes.json'), 'utf8'),
) as string[]

const twice = (values: string[]): string[] =>
  values.filter((value, index) => values.indexOf(value) !== index)

const headersOf = (path: string): string[] =>
  site.rules.find((rule) => rule.path === path)?.headers ?? []

describe('the menus of the site', () => {
  test('describe each page in one line', () => {
    expect(site.rows.length).toBeGreaterThan(20)
    expect(site.cards.length).toBeGreaterThan(3)
    expect(site.rows.filter(({ line }) => line.length > MENU_ROW_MAX)).toEqual([])
    expect(site.cards.filter(({ line }) => line.length > MENU_CARD_MAX)).toEqual([])
  })
})

describe('what a search result shows', () => {
  test('every page of the site has a description of its own', () => {
    const written = site.copies.map((copy) => copy.path).sort()
    const needed = pages
      .filter((path) => path !== APP_PATHS.HOME)
      .filter((path) => !OWN_COPY_ELSEWHERE.some((area) => `${path}/`.startsWith(`${area}/`)))
      .sort()
    expect(written).toEqual(needed)
  })

  test('a description says enough, fits, and is on one page only', () => {
    const outside = site.copies.filter(
      ({ description }) => description.length < site.copyMin || description.length > site.copyMax,
    )
    expect(outside).toEqual([])
    expect(twice(site.copies.map((copy) => copy.description))).toEqual([])
  })

  test('a guide of the docs is described whole, and no two share a title or a description', () => {
    const cut = site.guideDescriptions.filter(
      ({ description }) => description.endsWith(CUT) || description.length < GUIDE_DESCRIPTION_MIN,
    )
    expect(cut).toEqual([])
    expect(twice(site.guideDescriptions.map((guide) => guide.title))).toEqual([])
    expect(twice(site.guideDescriptions.map((guide) => guide.description))).toEqual([])
  })

  test('the docs menu, which loads no guide, names the guides there are', () => {
    expect(site.guides).toEqual(site.heads)
  })

  test('a text that is too long ends at a sentence, or at a word when there is none', () => {
    expect(site.within.short).toBe('A short line.')
    expect(site.within.sentences.length).toBeLessThanOrEqual(site.copyMax)
    expect(site.within.sentences.endsWith('detail.')).toBe(true)
    expect(site.within.long.length).toBeLessThanOrEqual(site.copyMax)
    expect(site.within.long.endsWith(`word${CUT}`)).toBe(true)
  })

  test('the picture of a shared link has room for its line', () => {
    expect(site.shareLedes.length).toBeGreaterThan(50)
    expect(site.shareLedes.filter(({ lede }) => lede.length > site.shareMax)).toEqual([])
  })
})

describe('what the site tells a program', () => {
  test('the homepage names llms.txt, its Markdown twin and the API catalog', () => {
    const [link = ''] = headersOf(APP_PATHS.HOME)
    expect(link).toContain(`<${APP_PATHS.LLMS}>; rel="describedby"`)
    expect(link).toContain(`<${APP_PATHS.HOME_MARKDOWN}>; rel="alternate"; type="text/markdown"`)
    expect(link).toContain(`<${APP_PATHS.API_CATALOG}>; rel="api-catalog"`)
    expect(site.llms).toEqual({ rel: 'describedby', type: 'text/plain', href: APP_PATHS.LLMS })
  })

  test('a Markdown twin names the page it is a copy of', () => {
    expect(headersOf('/*.md')).toEqual([
      'Content-Type: text/markdown; charset=utf-8',
      `Link: <${SITE}/:splat>; rel="canonical"`,
    ])
    expect(headersOf(APP_PATHS.HOME_MARKDOWN)).toEqual([
      '! Link',
      `Link: <${SITE}/>; rel="canonical"`,
    ])
  })

  test('the rules fit what the host reads, and add to the ones in the public folder', () => {
    const kept = readFileSync(PUBLIC_HEADERS, 'utf8').split('\n')
    const all = [...kept, ...site.lines]
    const paths = all.filter((line) => line.startsWith('/'))
    expect(paths.length).toBeLessThanOrEqual(HEADER_RULES_MAX)
    expect(twice(paths)).toEqual([])
    expect(all.filter((line) => line.length > HEADER_LINE_MAX)).toEqual([])
    expect(readFileSync(SITE_FILES_SCRIPT, 'utf8')).toContain('siteHeaderLines(origin)')
  })

  test('the API catalog leads to pages and addresses that exist', () => {
    const [rest, mcp] = site.catalog.linkset
    expect(site.catalog.linkset).toHaveLength(2)
    expect(rest?.anchor).toBe(`${API}${API_PATHS.DASHBOARD}`)
    expect(rest?.['service-desc']?.[0]?.href).toBe(`${API}${API_PATHS.DASHBOARD_OPENAPI}`)
    expect(mcp?.anchor).toBe(mcpAddressOf(API))
    expect(mcp?.['service-meta']?.[0]?.href).toBe(resourceMetadataAddressOf(mcpAddressOf(API)))

    const targets = site.catalog.linkset.flatMap(({ anchor: _anchor, ...relations }) =>
      Object.values(relations).flat(),
    )
    expect(targets.every((target) => target.href.startsWith('https://') && target.type)).toBe(true)
    const own = targets
      .filter((target) => target.href.startsWith(`${SITE}/`))
      .map((target) => target.href.slice(SITE.length))
    expect(own.filter((path) => path !== APP_PATHS.LLMS_FULL && !pages.includes(path))).toEqual([])
  })

  test('the host keeps the folder the catalog is written to for a file', () => {
    expect(existsSync(join(SITE_FOLDER, `public${APP_PATHS.API_CATALOG}`))).toBe(false)
    expect(existsSync(join(SITE_FOLDER, `public${APP_PATHS.LLMS}`))).toBe(false)
  })
})
