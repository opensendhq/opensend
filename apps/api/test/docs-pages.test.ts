import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import { AMAZON_SES_NAME } from '#api/constants/amazon-ses-names'
import { APP_NAME } from '#api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME } from '#api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '#api/constants/open-email'
import { PRODUCT_IMAGE_VERSION } from '#api/constants/server-package'

const PRODUCT_CODE = join(resolve(import.meta.dir, '../../..'), 'packages/app')
const HIGHLIGHTER = join(PRODUCT_CODE, '../ui/components/docs/highlight.ts')
const EM_DASH = '—'
const NAMED_VERSION = /This is version ([\d.]+\d)\./
const CODE_SPAN = /`[^`]*`/g
const LINK_TAG = /<([a-zA-Z][a-zA-Z0-9]*)>([^<]*)<\/([a-zA-Z][a-zA-Z0-9]*)>/g
const LOOSE_TAG = /<\/?[a-zA-Z]+>/

const READ_SCRIPT = `
import { DOCS_GUIDE_GROUPS, DOCS_GUIDE_PAGES } from '@/constants/docs-guide-heads'
import { DOCS_MOVE_GUIDES } from '@/constants/docs-move-heads'
import { DOCS_MOVES } from '@/constants/docs-moves.generated'
import { DOCS_LINKS } from '@/constants/docs-nav'
import { DOCS_PAGE_LOADERS } from '@/constants/docs-page-loaders'
import { DOCS_PAGES } from '@/constants/docs-pages'
import { DOCS_STACKS } from '@/constants/docs-stacks.generated'
import { SITE_RELEASES } from '@/constants/site-releases.generated'
import { SITE_SELF_HOST_SENDING_KEYS } from '@/constants/site-self-host'
import {
  SITE_SERVICES,
  siteImageBehind,
  siteImageNoted,
  siteInstallNote,
  siteServerWhen,
  siteServicesIn,
} from '@/constants/site-services'
import { docsServerSinceNote } from '@/constants/docs-server-release'
import { PRODUCT_IMAGE_VERSION } from '@repo/api/constants/server-package'
import { BRANDS_ALL } from '@repo/ui/constants/brands-all'
import { tokenize } from ${JSON.stringify(HIGHLIGHTER)}
const loaded = await Promise.all(
  Object.entries(DOCS_PAGE_LOADERS).map(async ([slug, load]) => ({
    slug,
    same: DOCS_PAGES.includes(await load()),
    answers: (await load()).slug,
  })),
)
const imageOf = (version, published) => {
  SITE_RELEASES.server = published.map((each) => ({ version: each }))
  return {
    behind: siteImageBehind(version),
    hero: siteImageNoted('What it does.', version),
    when: siteServerWhen(version).map(({ a }) => a),
    install: siteInstallNote(),
    note: docsServerSinceNote(version).text,
  }
}
const painted = (language, code) =>
  tokenize(code, language).flat().map(({ text, kind }) => [text.trim(), kind]).filter(([text]) => text)
console.log(JSON.stringify({
  loaded,
  pages: DOCS_PAGES,
  links: Object.keys(DOCS_LINKS),
  released: Object.fromEntries(Object.entries(SITE_RELEASES).map(([track, [newest]]) => [track, newest.version])),
  stacks: Object.fromEntries(Object.entries(DOCS_STACKS).map(([id, stack]) => [id, stack.files])),
  guides: DOCS_GUIDE_PAGES.map((head) => ({ slug: head.slug, mark: head.mark, drawn: head.mark in BRANDS_ALL })),
  groups: DOCS_GUIDE_GROUPS.map((group) => group.heads.length),
  moves: DOCS_MOVES,
  services: ['0.1.0', '0.5.0', '0.6.0', '0.10.0'].map(siteServicesIn),
  listed: SITE_SERVICES,
  keys: SITE_SELF_HOST_SENDING_KEYS,
  movers: DOCS_MOVE_GUIDES.map((head) => ({ slug: head.slug, drawn: head.mark in BRANDS_ALL })),
  colours: {
    bash: painted('bash', 'export KEY=re_1\\nnpm install left-pad --save\\ncat a.csv | node list.mjs a.csv'),
    elixir: painted('elixir', 'def send(order), do: Req.post!(url, json: %{to: "a@b.co", kind: :receipt})'),
    http: painted('http', 'POST /v1/emails HTTP/1.1\\nauthorization: Bearer re_1'),
  },
  images: {
    planned: imageOf('99.1.0', [PRODUCT_IMAGE_VERSION]),
    follows: imageOf('99.1.0', ['99.1.0', PRODUCT_IMAGE_VERSION]),
    out: imageOf(PRODUCT_IMAGE_VERSION, [PRODUCT_IMAGE_VERSION]),
  },
}))`

type Block = { kind: string; code?: string; samples?: { code: string }[] } & Record<string, unknown>
type Section = { id: string; title: string; blocks: Block[] }
type Page = {
  slug: string
  title: string
  lede: string
  sections: Section[]
  links?: Record<string, string>
}
type ImageCopy = { behind: boolean; hero: string; when: string[]; install: string; note: string }
type Read = {
  loaded: { slug: string; same: boolean; answers: string }[]
  pages: Page[]
  links: string[]
  released: Record<string, string>
  stacks: Record<string, Record<string, string>>
  guides: { slug: string; mark: string; drawn: boolean }[]
  groups: number[]
  moves: Record<string, string>
  services: string[]
  listed: { name: string; since: string }[]
  keys: { service: string; since: string; names: string[] }[]
  movers: { slug: string; drawn: boolean }[]
  images: { planned: ImageCopy; follows: ImageCopy; out: ImageCopy }
  colours: { bash: [string, string][]; elixir: [string, string][]; http: [string, string][] }
}

const read = ((): Read => {
  const run = Bun.spawnSync(['bun', '-e', READ_SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString()) as Read
})()

const PROSE_LESS = new Set(['code', 'language', 'kind', 'method', 'view', 'tone', 'href'])

const proseOf = (value: unknown, key = ''): string[] => {
  if (PROSE_LESS.has(key)) return []
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap((item) => proseOf(item, key))
  if (value === null || typeof value !== 'object') return []
  return Object.entries(value).flatMap(([name, held]) => proseOf(held, name))
}

const prose = read.pages.flatMap((page) =>
  [page.title, page.lede, ...page.sections.flatMap((section) => proseOf(section))].map((text) => ({
    page: page.slug,
    text,
    plain: text.replace(CODE_SPAN, ''),
  })),
)

const codeOf = (page: Page | undefined): string[] =>
  (page?.sections ?? []).flatMap((section) =>
    section.blocks.flatMap((block) => block.code ?? (block.samples ?? []).map((sample) => sample.code)),
  )

describe('the pages of the docs', () => {
  test('each page but the first is loaded by its own address, and an address loads its page', () => {
    expect(read.loaded.filter((entry) => !entry.same || entry.answers !== entry.slug)).toEqual([])
    expect(read.loaded.map((entry) => entry.slug).toSorted()).toEqual(
      read.pages
        .map((page) => page.slug)
        .filter(Boolean)
        .toSorted(),
    )
  })

  test('a version of the server is said to send through the services it knows, and through no later one', () => {
    const everyOne = `${APP_NAME}, ${OPEN_EMAIL_NAME}, ${CLOUDFLARE_EMAIL_NAME} or ${AMAZON_SES_NAME}`
    expect(read.services).toEqual([
      APP_NAME,
      `${APP_NAME} or ${OPEN_EMAIL_NAME}`,
      everyOne,
      everyOne,
    ])
  })

  test('the self-host page has the settings of every service the site names, and the docs explain each', () => {
    const [platform, ...others] = read.listed
    expect(platform?.name).toBe(APP_NAME)
    expect(read.keys.map(({ service, since }) => ({ name: service, since }))).toEqual(others)
    const settings = read.pages
      .find(({ slug }) => slug === 'self-hosting')
      ?.sections.find(({ id }) => id === 'settings')
    const said = proseOf(settings).join(' ')
    const names = read.keys.flatMap((key) => key.names)
    expect(names.length).toBeGreaterThan(0)
    expect(names.filter((name) => !said.includes(`\`${name}\``))).toEqual([])
  })

  test('a link in the prose names a page there is', () => {
    const known = new Map(
      read.pages.map((page) => [page.slug, new Set([...read.links, ...Object.keys(page.links ?? {})])]),
    )
    const wrong = prose.flatMap(({ page, plain }) => {
      const tags = [...plain.matchAll(LINK_TAG)].filter(
        ([, open = '', words, close]) => open !== close || !words || !known.get(page)?.has(open),
      )
      const loose = LOOSE_TAG.exec(plain.replace(LINK_TAG, ''))
      return [...tags.map(([tag]) => `${page}: ${tag}`), ...(loose ? [`${page}: ${loose[0]}`] : [])]
    })
    expect(wrong).toEqual([])
  })

  test('a link a page brings itself is used on it, leaves over https or opens the record helper at the provider of the page, and hides no link of the docs', () => {
    const own = read.pages.flatMap((page) =>
      Object.entries(page.links ?? {}).map(([name, href]) => ({ page: page.slug, name, href })),
    )
    const said = (slug: string) => prose.filter(({ page }) => page === slug).map(({ plain }) => plain).join(' ')
    expect(own.length).toBeGreaterThan(0)
    expect(own.filter(({ page, name }) => !said(page).includes(`<${name}>`))).toEqual([])
    const helperOf = (slug: string) => `/tools/dns-record-helper?provider=${slug.replace(/-dns$/, '')}`
    expect(
      own.filter(({ page, href }) => !href.startsWith('https://') && href !== helperOf(page)),
    ).toEqual([])
    expect(own.filter(({ name }) => read.links.includes(name))).toEqual([])
  })

  test('the prose has no em dash and no code span left open', () => {
    expect(prose.filter(({ text }) => text.includes(EM_DASH))).toEqual([])
    expect(prose.filter(({ plain }) => plain.includes('`')).map(({ page, text }) => `${page}: ${text}`)).toEqual([])
  })

  test('the page of an SDK names the version its registry serves, not one that is cut and waits', () => {
    const named = prose.flatMap(({ page, plain }) => {
      const version = NAMED_VERSION.exec(plain)?.[1]
      return version ? [[page, version]] : []
    })
    expect(named.length).toBe(9)
    expect(named).toEqual(named.map(([page = '']) => [page, read.released[page] ?? 'not out']))
  })

  test('the image of the server is named at the version its registry serves, not at that of the package', () => {
    const named = prose.filter(({ text }) => text.includes('The image, which the installer with Docker installs'))
    expect(named.map(({ page }) => page)).toEqual(['self-hosting'])
    expect(named[0]?.text).toContain(`installs, is at ${PRODUCT_IMAGE_VERSION}.`)
    expect(prose.filter(({ text }) => text.includes('is out as an image'))).toEqual([])
  })

  test('a version whose image follows is said to need the installer without Docker, until it is out', () => {
    const { planned, follows, out } = read.images
    expect([planned.behind, follows.behind, out.behind]).toEqual([false, true, false])
    expect(planned.when[0]).toContain('99.1.0 of the server, which is not out yet')
    expect(planned.note).toContain('99.1.0 of the server, which is not out yet')
    expect(planned.install).not.toContain('99.1.0')

    expect(follows.hero).toMatch(/^What it does\. .*installer without Docker/)
    expect(follows.when).toHaveLength(1)
    for (const text of [follows.when[0], follows.note, follows.install]) {
      expect(text).toContain('99.1.0')
      expect(text).toContain(PRODUCT_IMAGE_VERSION)
      expect(text).toContain('without Docker')
    }

    expect(out.hero).toBe('What it does.')
    expect(out.when).toEqual([])
    expect(out.note).toBe(`This way is in the server since ${PRODUCT_IMAGE_VERSION}.`)
    expect(out.install).not.toContain('without Docker')
  })

  test('the parts of a page have an id each, and no code block is empty', () => {
    const twice = read.pages.filter(
      (page) => new Set(page.sections.map((section) => section.id)).size !== page.sections.length,
    )
    expect(twice.map((page) => page.slug)).toEqual([])
    expect(read.pages.filter((page) => codeOf(page).some((code) => !code.trim())).map((page) => page.slug)).toEqual([])
  })
})

describe('the quickstarts', () => {
  test('every language, framework and platform of the list has a mark and a page', () => {
    expect(read.groups.reduce((sum, count) => sum + count, 0)).toBe(read.guides.length)
    expect(read.guides.filter((guide) => !guide.drawn)).toEqual([])
    const slugs = new Set(read.pages.map((page) => page.slug))
    expect(read.guides.filter((guide) => !slugs.has(guide.slug))).toEqual([])
  })

  test('every file that was run is printed on the page of its stack', () => {
    const missing = Object.entries(read.stacks).flatMap(([id, files]) => {
      const printed = codeOf(read.pages.find((page) => page.slug === id))
      return Object.entries(files)
        .filter(([, code]) => !printed.includes(code))
        .map(([path]) => `${id}: ${path}`)
    })
    expect(missing).toEqual([])
  })
})

describe('the guides for a move', () => {
  const guides = read.pages.filter((page) => read.movers.some((mover) => mover.slug === page.slug))

  test('every service of the list has a mark and a page', () => {
    expect(read.movers.filter((mover) => !mover.drawn)).toEqual([])
    expect(guides.map((page) => page.slug).toSorted()).toEqual(read.movers.map((mover) => mover.slug).toSorted())
  })

  test('every script that was run is printed on a page, and no page prints one that was not', () => {
    const migrate = read.pages.filter((page) => page.slug === 'migrate')
    const printed = new Set([...guides, ...migrate].flatMap(codeOf))
    const unused = Object.entries(read.moves).filter(([, code]) => !printed.has(code))
    expect(unused.map(([file]) => file)).toEqual([])
    const run = new Set(Object.values(read.moves))
    const loose = [...printed].filter((code) => code.includes('./move.mjs') && !run.has(code))
    expect(loose).toEqual([])
  })

  test('a file a page tells to run is on that page', () => {
    const missing = guides.flatMap((page) => {
      const code = codeOf(page)
      const files = code.flatMap((block) => [...block.matchAll(/^node (\S+\.mjs)/gm)].map(([, file = '']) => file))
      return files.filter((file) => !code.includes(read.moves[file] ?? '')).map((file) => `${page.slug}: ${file}`)
    })
    expect(missing).toEqual([])
  })

  test('each says where its facts come from, and that the two are not connected', () => {
    const own = guides.filter((page) => page.links)
    expect(own.map((page) => page.slug).toSorted()).toEqual([
      'customer-io',
      'mailchimp',
      'mailgun',
      'postmark',
      'sendgrid',
    ])
    for (const page of own) {
      const sources = JSON.stringify(page.sections.find((section) => section.id === 'sources'))
      expect(sources).toContain('is a trademark of its owner')
      expect(sources).toContain('the two are not connected')
      expect(Object.keys(page.links ?? {}).filter((name) => !sources.includes(`<${name}>`))).toEqual([])
    }
  })
})

describe('the colours of the code', () => {
  test('a command is one at the start of a line and after a pipe, and nowhere else', () => {
    const commands = read.colours.bash.filter(([, kind]) => kind === 'command').map(([text]) => text)
    expect(commands).toEqual(['export', 'npm', 'cat', 'node'])
    expect(read.colours.bash).toContainEqual(['--save', 'flag'])
    expect(read.colours.bash.filter(([text]) => text === 'a.csv').map(([, kind]) => kind)).toEqual(['plain', 'plain'])
  })

  test('Elixir has its keywords, its keys and its atoms', () => {
    expect(read.colours.elixir).toContainEqual(['def', 'keyword'])
    expect(read.colours.elixir).toContainEqual(['json:', 'key'])
    expect(read.colours.elixir).toContainEqual([':receipt', 'literal'])
    expect(read.colours.elixir).toContainEqual(['"a@b.co"', 'string'])
  })

  test('a header of a request is a key in small letters too', () => {
    expect(read.colours.http).toContainEqual(['POST', 'method'])
    expect(read.colours.http).toContainEqual(['authorization', 'key'])
  })
})
