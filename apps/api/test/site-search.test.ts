import { APP_PATHS } from '#api/constants/app-paths'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_API_VERSION, DASHBOARD_MCP_VERSIONS } from '#api/constants/dashboard'
import { mcpAddressOf, resourceMetadataAddressOf } from '#api/constants/mcp-address'
import {
  PRODUCT_MCP_REGISTRY_NAME,
  PRODUCT_MCP_URL,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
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
const MENU_TALL_CARD_MAX = 2 * MENU_CARD_MAX - 6
const GUIDE_DESCRIPTION_MIN = 100
const CUT = '...'
const HEADER_RULES_MAX = 100
const HEADER_LINE_MAX = 2000
const CARD_LINE_MAX = 100
const REPEATED_PAGE = /^\/docs\/(?:sdk|cli|mcp)\/./
const OWN_COPY_ELSEWHERE = ['/docs', '/templates', '/blog', '/changelog']

const SITE_SCRIPT = `
import { HOMEPAGE_SITE_GROUP_KINDS, HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import { homepageFooterLinks, homepageMenuLine } from '@/lib/homepage-site'
import { SITE_RELEASES } from '@/constants/site-releases.generated'
import { SITE_SENDING_WAYS, siteSendingWayLabel, siteSendingWayNote } from '@/constants/site-sending'
import { SITE_META_COPY, SITE_META_COPY_MAX, SITE_META_COPY_MIN } from '@/constants/site-meta-copy'
import { DOCS_NAV_PAGES } from '@/constants/docs-nav'
import { DOCS_PAGES } from '@/constants/docs-pages'
import { SHARE_CARD_LEDE_MAX } from '@/constants/site-share'
import { siteDescriptionWithin } from '@/lib/site-description'
import { siteCanonicalOf, siteIsOwnPage } from '@/lib/site-canonical'
import { siteApiCatalog, siteHeaderLines, siteHeaderRules, siteRobotsLines } from '@/lib/site-headers'
import { docsMeta } from '@/lib/docs'
import { shareCards } from '@/lib/site-share'
import { SITE_LLMS_LINK } from '@/constants/site-headers'
import { SITE_FILES_REDIRECTS } from '@/constants/scripts'
import { docsJavaInstall } from '@/constants/docs-installs'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { siteAiCatalog, siteRegistryProof, siteServerCard, siteSkillsIndex } from '@/lib/site-agent-files'
import { scriptsLast } from '@/lib/site-render'
import { readFileSync } from 'node:fs'
const registered = JSON.parse(readFileSync('../cli/server.json', 'utf8'))
const shown = (link) => ({ title: link.title(), line: homepageMenuLine(link) })
const selfHost = HOMEPAGE_SITE_MENUS.find((menu) => menu.id === 'self-host')
const company = HOMEPAGE_SITE_MENUS.find((menu) => menu.id === 'company')
const badges = (versions) => {
  SITE_RELEASES.server = versions.map((version) => ({ version }))
  return SITE_SENDING_WAYS.map((way) => [way.id, siteSendingWayNote(way) ?? null, siteSendingWayLabel(way)])
}
const head = ({ slug, title, lede, meta }) => ({ slug, title, lede, meta })
console.log(JSON.stringify({
  rows: HOMEPAGE_SITE_MENUS.flatMap((menu) =>
    menu.groups
      .filter((group) => !group.kind || group.kind === HOMEPAGE_SITE_GROUP_KINDS.ROWS)
      .flatMap((group) => group.links.map(shown)),
  ),
  cards: HOMEPAGE_SITE_MENUS.flatMap((menu) => menu.cards.map(shown)),
  columns: HOMEPAGE_SITE_MENUS.flatMap((menu) =>
    menu.groups
      .filter((group) => group.kind === HOMEPAGE_SITE_GROUP_KINDS.CARDS)
      .flatMap((group) => group.links.map(shown)),
  ),
  sides: selfHost.groups.map((group) => ({ id: group.id, links: group.links.map((link) => link.id) })),
  both: selfHost.strip.links.map((link) => link.id),
  footer: { selfHost: homepageFooterLinks(selfHost).map((link) => link.id), company: homepageFooterLinks(company).map((link) => link.id) },
  badges: [
    ['0.5.0', '0.4.0', '0.3.0', '0.2.0', '0.1.0'],
    ['0.6.0', '0.5.0', '0.4.0', '0.3.0', '0.2.0', '0.1.0'],
    ['0.8.0', '0.7.0', '0.6.0', '0.5.0', '0.4.0', '0.3.0', '0.2.0', '0.1.0'],
    ['0.9.0', '0.8.0', '0.7.0', '0.6.0', '0.5.0', '0.4.0', '0.3.0', '0.2.0', '0.1.0'],
  ].map(badges),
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
  robots: siteRobotsLines(${JSON.stringify(SITE)}),
  catalog: siteApiCatalog(${JSON.stringify(SITE)}, ${JSON.stringify(API)}),
  llms: SITE_LLMS_LINK,
  agentCatalog: siteAiCatalog(${JSON.stringify(SITE)}, registered),
  card: siteServerCard(${JSON.stringify(SITE)}, registered),
  proofs: [${JSON.stringify(PRODUCT_SITE_URL)}, ${JSON.stringify(SITE)}, ''].map(siteRegistryProof),
  skills: siteSkillsIndex([readFileSync('../../skills/${PRODUCT_SLUG}/SKILL.md', 'utf8')]),
  ordered: [
    '<head><link rel="modulepreload" href="/a.js"/><title>x</title><link rel="stylesheet" href="/a.css"/></head><body><link rel="modulepreload" href="/a.js"/></body>',
    'no head',
  ].map(scriptsLast),
  redirects: SITE_FILES_REDIRECTS,
  canonicals: JSON.parse(readFileSync('../../apps/web/prerender-routes.json', 'utf8'))
    .filter((path) => !siteIsOwnPage(path))
    .map((path) => [path, siteCanonicalOf(path)]),
  named: ['/docs/cli/emails/send', '/docs/cli', '/docs/api/emails/send'].map((path) =>
    docsMeta('Title', 'Description', path).filter((tag) => tag.rel === 'canonical' || tag.property === 'og:url' || tag.type === 'text/markdown').map((tag) => tag.href ?? tag.content),
  ),
  java: { out: siteNpmRelease(SITE_CHANGELOG_TRACKS.JAVA)?.version, install: JSON.stringify(docsJavaInstall()) },
}))`

type Line = { title: string; line: string }
type Copy = { path: string; title: string | null; description: string }
type Head = { slug: string; title: string; lede: string; meta?: Record<string, string> }
type Described = { slug: string; title: string; description: string }
type Target = { href: string; type: string; title?: string }
type Linked = { anchor: string } & Record<string, Target[]>
type Badge = [id: string, note: string | null, label: string]
type Site = {
  rows: Line[]
  cards: Line[]
  columns: Line[]
  sides: { id: string; links: string[] }[]
  both: string[]
  footer: { selfHost: string[]; company: string[] }
  badges: Badge[][]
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
  robots: string[]
  catalog: { linkset: Linked[] }
  llms: { rel: string; type: string; href: string }
  agentCatalog: { specVersion: string; entries: Record<string, string>[] }
  card: { description: string } & Record<string, unknown>
  proofs: (string | null)[]
  skills: { skills: { name: string; url: string; digest: string }[] }
  ordered: string[]
  redirects: string[]
  canonicals: [path: string, shown: string][]
  named: string[][]
  java: { out: string; install: string }
}

const readSite = (): Site => {
  const run = Bun.spawnSync(['bun', '-e', SITE_SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', VITE_PUBLIC_SITE_URL: SITE },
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
    expect(site.columns.length).toBeGreaterThan(0)
    expect(site.columns.filter(({ line }) => line.length > MENU_TALL_CARD_MAX)).toEqual([])
  })

  test('set what we host beside what you host, with the engine first', () => {
    expect(site.sides).toEqual([
      { id: 'cloud', links: ['cloud'] },
      { id: 'run', links: ['engine', 'platform', 'openemail', 'cloudflare', 'amazon-ses'] },
    ])
    expect(site.both).toEqual(['self-host', 'hosting-choice', 'source'])
    expect(site.footer.selfHost).toEqual(site.both)
    expect(site.footer.company).not.toContain('source')
  })

  test('say Soon of a way that is not out, and New of one of the last three versions', () => {
    const [before, brought, kept, past] = site.badges
    expect(before).toEqual([
      ['engine', 'default', 'Default'],
      ['platform', null, 'Since 0.1.0'],
      ['openemail', null, 'Since 0.2.0'],
      ['cloudflare', 'soon', 'Soon'],
      ['amazon-ses', 'soon', 'Soon'],
    ])
    for (const badges of [brought, kept]) {
      expect(badges?.slice(0, 3)).toEqual(before?.slice(0, 3))
      expect(badges?.slice(3)).toEqual([
        ['cloudflare', 'new', 'New in 0.6.0'],
        ['amazon-ses', 'new', 'New in 0.6.0'],
      ])
    }
    expect(past?.slice(3)).toEqual([
      ['cloudflare', null, 'Since 0.6.0'],
      ['amazon-ses', null, 'Since 0.6.0'],
    ])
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
    expect(link).toContain(`<${APP_PATHS.AI_CATALOG}>; rel="ai-catalog"`)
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

  test('a page of the SDK, the CLI or MCP names the page of the API it repeats', () => {
    expect(site.canonicals.length).toBeGreaterThan(500)
    expect(site.canonicals.filter(([path]) => !REPEATED_PAGE.test(path))).toEqual([])
    expect(site.canonicals.filter(([, shown]) => !pages.includes(shown))).toEqual([])
    expect(pages.filter((path) => REPEATED_PAGE.test(path)).length).toBe(site.canonicals.length)

    const reference = `${SITE}/docs/api/emails/send`
    expect(site.named).toEqual([
      ['/docs/cli/emails/send.md', reference, reference],
      ['/docs/cli.md', `${SITE}/docs/cli`, `${SITE}/docs/cli`],
      ['/docs/api/emails/send.md', reference, reference],
    ])
    for (const face of ['sdk', 'cli', 'mcp']) {
      expect(headersOf(`/docs/${face}/*.md`)).toEqual([
        '! Link',
        `Link: <${SITE}/docs/api/:splat>; rel="canonical"`,
      ])
    }
  })

  test('the sitemap and the list of changed pages leave the repeated pages out', () => {
    const script = readFileSync(SITE_FILES_SCRIPT, 'utf8')
    expect(script).toContain('const ownPages = pages.filter(siteIsOwnPage)')
    expect(script).toContain('...ownPages.map((path) => {')
    expect(script).toContain('changed.filter(siteIsOwnPage)')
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

  test('a font and a logo that mail loads is kept for a day, on both hosts', () => {
    const rules = readFileSync(PUBLIC_HEADERS, 'utf8').split('\n\n')
    for (const folder of ['/brand/*', '/fonts/*']) {
      expect(rules.find((rule) => rule.startsWith(folder))).toContain('Cache-Control: public, max-age=86400, stale-while-revalidate=604800')
    }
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
    const files = new Set<string>([APP_PATHS.LLMS_FULL, APP_PATHS.MCP_SERVER_CARD])
    expect(own.filter((path) => !files.has(path) && !pages.includes(path))).toEqual([])
  })

  test('the agent catalog leads to a card that says what the MCP server answers', () => {
    expect(site.agentCatalog.specVersion).toBe('1.0')
    expect(site.agentCatalog.entries).toEqual([
      expect.objectContaining({
        type: 'application/mcp-server-card+json',
        url: `${SITE}${APP_PATHS.MCP_SERVER_CARD}`,
        version: DASHBOARD_API_VERSION,
      }),
    ])
    expect(site.card).toMatchObject({
      name: PRODUCT_MCP_REGISTRY_NAME,
      version: DASHBOARD_API_VERSION,
      remotes: [{ url: PRODUCT_MCP_URL, supportedProtocolVersions: [...DASHBOARD_MCP_VERSIONS] }],
    })
    expect(site.card.description.length).toBeLessThanOrEqual(CARD_LINE_MAX)
    expect(headersOf(APP_PATHS.MCP_SERVER_CARD)).toContain(
      'Content-Type: application/mcp-server-card+json',
    )
    expect(headersOf(APP_PATHS.AI_CATALOG)).toContain('Content-Type: application/ai-catalog+json')
  })

  test('the key that may list under our domain is shown by our own site and by no copy of it', () => {
    const [ours, ...others] = site.proofs
    expect(ours).toMatch(/^v=MCPv1; k=ed25519; p=[A-Za-z0-9+/]{43}=$/)
    expect(others).toEqual([null, null])
  })

  test('the skills index names the file it leads to by its digest', () => {
    const [skill] = site.skills.skills
    expect(site.skills.skills).toHaveLength(1)
    expect(skill?.name).toBe(PRODUCT_SLUG)
    expect(skill?.url).toBe(`/.well-known/agent-skills/${PRODUCT_SLUG}/SKILL.md`)
    expect(skill?.digest).toMatch(/^sha256:[0-9a-f]{64}$/)
    expect(headersOf('/.well-known/agent-skills/*')).toEqual([
      '! Link',
      'Access-Control-Allow-Origin: *',
    ])
  })

  test('an email shown in a frame is listed in search as no page of its own, and stays open to a crawler', () => {
    const framed = ['/templates/preview/']
    const files = readdirSync(join(SITE_FOLDER, 'public'), { recursive: true })
      .map((file) => `/${file}`)
      .filter((file) => file.endsWith('.html'))
    expect(files.length).toBeGreaterThan(0)
    expect(files.filter((file) => !framed.some((folder) => file.startsWith(folder)))).toEqual([])
    expect(framed.filter((folder) => !files.some((file) => file.startsWith(folder)))).toEqual([])
    for (const folder of framed) {
      expect(headersOf(`${folder}*`)).toEqual(['X-Robots-Tag: noindex, indexifembedded'])
    }
    expect(site.robots.filter((line) => line.startsWith('Disallow'))).toEqual([])
    expect(site.robots).toContain(`Sitemap: ${SITE}${APP_PATHS.SITEMAP}`)
  })

  test('the scripts of a page come after what its first paint needs', () => {
    expect(site.ordered).toEqual([
      '<head><title>x</title><link rel="stylesheet" href="/a.css"/><link rel="modulepreload" fetchpriority="low" href="/a.js"/></head><body><link rel="modulepreload" href="/a.js"/></body>',
      'no head',
    ])
  })

  test('a slash at the end of an address is taken off, and no address leads off the site', () => {
    const rules = site.redirects.map((rule) => {
      const [from = '', to = '', status] = rule.split(' ')
      return { from: new RegExp(`^${from.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`), to, status }
    })
    const ledTo = (path: string): string | null => {
      const rule = rules.find(({ from }) => from.test(path))
      const parts = rule?.from.exec(path)?.groups ?? {}
      return rule?.to.replace(/:(\w+)/g, (_, name: string) => parts[name] ?? '') ?? null
    }
    expect(rules.every(({ status }) => status === '301')).toBe(true)
    expect(pages.filter((path) => path !== APP_PATHS.HOME && ledTo(`${path}/`) !== path)).toEqual([])
    expect(['//other.example/', '///other.example/', '//other.example/a/'].map(ledTo)).toEqual([
      null,
      null,
      null,
    ])
  })

  test('the Java guide installs a version that is out, since its line names one', () => {
    expect(site.java.out).toMatch(/^\d+\.\d+\.\d+$/)
    expect(site.java.install.match(/\d+\.\d+\.\d+/g)).toEqual([site.java.out, site.java.out])
  })

  test('the host keeps the folder the catalog is written to for a file', () => {
    expect(existsSync(join(SITE_FOLDER, `public${APP_PATHS.API_CATALOG}`))).toBe(false)
    expect(existsSync(join(SITE_FOLDER, `public${APP_PATHS.LLMS}`))).toBe(false)
  })
})
