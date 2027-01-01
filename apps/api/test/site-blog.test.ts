import { EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const APP = join(REPO, 'packages/app')
const UI = join(REPO, 'packages/ui')
const SITE = 'https://site.example'
const TITLE = 'Email & code: 100% yours? #1'
const SHARE_SCRIPT = `
import { BLOG_POSTS } from ${JSON.stringify(join(APP, 'constants/blog-posts.ts'))}
import { blogShareLinks, blogShareUrl } from ${JSON.stringify(join(APP, 'lib/blog-share.ts'))}
import { blogHeadOf } from ${JSON.stringify(join(APP, 'lib/blog-text.ts'))}
const [first] = BLOG_POSTS
const post = { ...blogHeadOf(first), title: ${JSON.stringify(TITLE)} }
const url = blogShareUrl(post)
console.log(JSON.stringify({
  slug: post.slug,
  url,
  links: url ? blogShareLinks(post, url).map(({ id, href }) => ({ id, href })) : [],
}))`

type Shared = { slug: string; url: string | null; links: { id: string; href: string }[] }

const answerOf = <Answer>(script: string, address: string): Answer => {
  const run = Bun.spawnSync(['bun', '-e', script], {
    cwd: APP,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', VITE_PUBLIC_SITE_URL: address },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString())
}

const shared = (address: string): Shared => answerOf<Shared>(SHARE_SCRIPT, address)

describe('the share links of a post', () => {
  test('hand every network the address of the post, and its title where one is taken', () => {
    const { slug, url: found, links } = shared(SITE)
    const url = `${SITE}/blog/${slug}`
    expect(found).toBe(url)
    expect(links.map((link) => link.id)).toEqual([
      'x',
      'linkedin',
      'facebook',
      'reddit',
      'whatsapp',
      'hacker-news',
    ])

    const read = Object.fromEntries(
      links.map(({ id, href }) => {
        const address = new URL(href)
        expect(address.protocol).toBe('https:')
        expect(address.hash).toBe('')
        return [id, Object.fromEntries(address.searchParams)]
      }),
    )
    expect(read).toEqual({
      x: { text: TITLE, url },
      linkedin: { url },
      facebook: { u: url },
      reddit: { url, title: TITLE },
      whatsapp: { text: `${TITLE} ${url}` },
      'hacker-news': { u: url, t: TITLE },
    })
  })

  test('are left out by a build that does not know its own address', () => {
    expect(shared('')).toMatchObject({ url: null, links: [] })
  })
})

const BLOG_SCRIPT = `
import { BLOG_AUTHORS } from ${JSON.stringify(join(APP, 'constants/blog-authors.ts'))}
import { BLOG_HEADS } from ${JSON.stringify(join(APP, 'constants/blog-heads.generated.ts'))}
import { BLOG_POST_LOADERS } from ${JSON.stringify(join(APP, 'constants/blog-post-loaders.ts'))}
import { BLOG_POSTS } from ${JSON.stringify(join(APP, 'constants/blog-posts.ts'))}
import {
  blogPostsIn, blogPostsNear, blogPostsTagged, blogTags, blogTopics,
} from ${JSON.stringify(join(APP, 'lib/blog.ts'))}
import {
  blogAuthorMeta, blogPostMeta, blogTagMeta, blogTopicMeta,
} from ${JSON.stringify(join(APP, 'lib/blog-meta.ts'))}
import { blogHeadOf } from ${JSON.stringify(join(APP, 'lib/blog-text.ts'))}
const slugs = (posts) => posts.map((post) => post.slug)
const group = (posts, meta) => (entry) => ({
  id: entry.id,
  label: entry.label(),
  title: entry.title(),
  line: entry.line(),
  posts: slugs(posts(entry)),
  meta: meta(entry),
})
console.log(JSON.stringify({
  posts: BLOG_POSTS.map((post) => ({
    slug: post.slug,
    title: post.title(),
    published: post.published,
    topics: post.topics,
    tags: post.tags,
    near: slugs(blogPostsNear(post)),
    samples: post.sections().flatMap((section) => section.blocks)
      .flatMap((block) => (block.kind === 'code' && block.language === 'ts' ? [block.code] : [])),
    meta: blogPostMeta(blogHeadOf(post)),
  })),
  heads: BLOG_HEADS,
  written: BLOG_POSTS.map(blogHeadOf),
  loaded: await Promise.all(
    Object.entries(BLOG_POST_LOADERS).map(async ([slug, load]) => ({ slug, post: (await load()).slug })),
  ),
  topics: blogTopics().map(group(blogPostsIn, blogTopicMeta)),
  tags: blogTags().map(group(blogPostsTagged, blogTagMeta)),
  authors: Object.values(BLOG_AUTHORS).map((author) => ({
    name: author.name,
    team: author.team,
    links: author.profiles.map((profile) => profile.href),
    meta: blogAuthorMeta(author),
  })),
}))`

type Tagged = Record<string, unknown>

type Meta = { property?: string; content?: string; 'script:ld+json'?: { '@graph': Tagged[] } }

type Post = {
  slug: string
  title: string
  published: string
  topics: string[]
  tags: string[]
  near: string[]
  samples: string[]
  meta: Meta[]
}

type Group = {
  id: string
  label: string
  title: string
  line: string
  posts: string[]
  meta: Meta[]
}

type Author = { name: string; team: boolean; links: string[]; meta: Meta[] }

type Head = { slug: string; published: string }

type Blog = {
  posts: Post[]
  heads: Head[]
  written: Head[]
  loaded: { slug: string; post: string }[]
  topics: Group[]
  tags: Group[]
  authors: Author[]
}

const blog = answerOf<Blog>(BLOG_SCRIPT, SITE)

const graphOf = (meta: Meta[], type: string): Tagged =>
  meta
    .flatMap((entry) => entry['script:ld+json']?.['@graph'] ?? [])
    .find((entry) => entry['@type'] === type) ?? {}

const crumbsOf = (meta: Meta[]): Tagged[] =>
  graphOf(meta, 'BreadcrumbList').itemListElement as Tagged[]

const propertyOf = (meta: Meta[], property: string): string[] =>
  meta.flatMap((entry) => (entry.property === property && entry.content ? [entry.content] : []))

const labelled = (groups: Group[], ids: string[]): string[] =>
  ids.map((id) => groups.find((group) => group.id === id)?.label ?? '')

describe('what the lists of the blog load in place of the posts', () => {
  test('is the head of every post as it is written, the newest first', () => {
    const newest = [...blog.written].sort((first, second) =>
      second.published.localeCompare(first.published),
    )
    expect(blog.heads).toEqual(newest)
  })

  test('comes with a loader for every post, which brings that post', () => {
    expect(blog.loaded.map(({ slug }) => slug).sort()).toEqual(
      blog.posts.map(({ slug }) => slug).sort(),
    )
    expect(blog.loaded.filter(({ slug, post }) => slug !== post)).toEqual([])
  })
})

const TAGS_SCRIPT = `
import { BLOG_POSTS } from ${JSON.stringify(join(APP, 'constants/blog-posts.ts'))}
import { DOCS_PAGES } from ${JSON.stringify(join(APP, 'constants/docs-pages.ts'))}
import { DOCS_LINKS } from ${JSON.stringify(join(APP, 'constants/docs-nav.ts'))}
import { DOCS_CODE_SPAN, DOCS_CODE_TAG, DOCS_TAGGED, DOCS_TEXT_TAGS } from ${JSON.stringify(join(APP, 'constants/docs.ts'))}
const SAMPLES = ['code', 'url', 'html', 'samples', 'answer', 'language']
const nested = []
const unknown = []
let texts = 0
const read = (slug, value, links) => {
  if (Array.isArray(value)) return value.forEach((part) => read(slug, part, links))
  if (value && typeof value === 'object') {
    const own = { ...links, ...value.links }
    return Object.entries(value).forEach(([key, part]) => {
      if (!SAMPLES.includes(key)) read(slug, part, own)
    })
  }
  if (typeof value !== 'string') return
  texts += 1
  for (const [, tag, inner] of value.replace(DOCS_CODE_SPAN, DOCS_CODE_TAG).matchAll(DOCS_TAGGED)) {
    if (tag !== 'b' && tag !== 'c' && !(tag in links)) unknown.push({ slug, tag })
    if (tag !== 'c' && inner.match(DOCS_TEXT_TAGS)) nested.push({ slug, tag, inner })
  }
}
const written = BLOG_POSTS.map((post) => ({
  slug: post.slug,
  links: post.links,
  tldr: post.tldr(),
  sections: post.sections(),
}))
for (const page of [...written, ...DOCS_PAGES]) read(page.slug, page, DOCS_LINKS)
console.log(JSON.stringify({ texts, nested, unknown }))`

type TaggedTexts = {
  texts: number
  nested: { slug: string; tag: string; inner: string }[]
  unknown: { slug: string; tag: string }[]
}

describe('the text of a post and of a docs page', () => {
  test('has no code or link inside bold text or a link, and names only links there are', () => {
    const { texts, nested, unknown } = answerOf<TaggedTexts>(TAGS_SCRIPT, SITE)
    expect(texts).toBeGreaterThan(5_000)
    expect(nested).toEqual([])
    expect(unknown).toEqual([])
  })
})

describe('the topics and the tags of the blog', () => {
  test('are a few on every post, and never the same one twice', () => {
    for (const { slug, topics, tags } of blog.posts) {
      for (const ids of [topics, tags]) {
        expect({ slug, few: ids.length >= 1 && ids.length <= 4 }).toEqual({ slug, few: true })
        expect({ slug, ids: [...new Set(ids)] }).toEqual({ slug, ids })
      }
    }
  })

  test('have a page of their own, worth finding: two posts or more and a description that fits', () => {
    for (const { id, posts, line } of [...blog.topics, ...blog.tags]) {
      expect({ id, posts: posts.length >= 2 }).toEqual({ id, posts: true })
      expect({ id, fits: line.length >= 110 && line.length <= 144 }).toEqual({ id, fits: true })
    }
    const lines = [...blog.topics, ...blog.tags].map((group) => group.line)
    expect(new Set(lines).size).toBe(lines.length)
  })

  test('choose the four posts under a post, which has something in common with the first', () => {
    for (const { slug, near, topics, tags } of blog.posts) {
      expect(near).toHaveLength(4)
      expect(new Set([slug, ...near]).size).toBe(5)
      const first = blog.posts.find((post) => post.slug === near[0])
      const common = [...topics, ...tags].filter((id) =>
        [...(first?.topics ?? []), ...(first?.tags ?? [])].includes(id),
      )
      expect({ slug, common: common.length > 0 }).toEqual({ slug, common: true })
    }
  })
})

describe('what a search engine reads of the blog', () => {
  test('the breadcrumb of a post goes through its main topic', () => {
    for (const { slug, title, topics, meta } of blog.posts) {
      const [main] = labelled(blog.topics, topics)
      expect(crumbsOf(meta)).toEqual([
        { '@type': 'ListItem', position: 1, name: 'Blog', item: `${SITE}/blog` },
        { '@type': 'ListItem', position: 2, name: main, item: `${SITE}/blog/topics/${topics[0]}` },
        { '@type': 'ListItem', position: 3, name: title, item: `${SITE}/blog/${slug}` },
      ])
    }
  })

  test('a post names its main topic once and each of its tags', () => {
    for (const { published, topics, tags, meta } of blog.posts) {
      const [main] = labelled(blog.topics, topics)
      const names = labelled(blog.tags, tags)
      expect(propertyOf(meta, 'article:section')).toEqual([main ?? ''])
      expect(propertyOf(meta, 'article:tag')).toEqual(names)
      expect(graphOf(meta, 'BlogPosting')).toMatchObject({
        articleSection: main,
        keywords: names,
        datePublished: published,
      })
    }
  })

  test('an author is known by links of their own, and works for the product only where that was said', () => {
    for (const { name, team, links, meta } of blog.authors) {
      const person = graphOf(meta, 'Person')
      expect(person).toMatchObject({ name, sameAs: links })
      expect(links.length).toBeGreaterThan(0)
      expect(links.filter((link) => new URL(link).protocol !== 'https:')).toEqual([])
      expect('worksFor' in person).toBe(team)
    }
  })

  test('the page of a topic or a tag lists its posts in order and ends its breadcrumb on itself', () => {
    for (const [segment, groups] of Object.entries({ topics: blog.topics, tags: blog.tags })) {
      for (const { id, label, posts, meta } of groups) {
        const page = graphOf(meta, 'CollectionPage')
        const list = page.mainEntity as { numberOfItems: number; itemListElement: Tagged[] }
        expect(page.url).toBe(`${SITE}/blog/${segment}/${id}`)
        expect(list.numberOfItems).toBe(posts.length)
        expect(list.itemListElement.map((entry) => entry.url)).toEqual(
          posts.map((slug) => `${SITE}/blog/${slug}`),
        )
        expect(crumbsOf(meta).map((entry) => entry.name)).toEqual(['Blog', label])
      }
    }
  })
})

const DATA_SCRIPT = `
import * as lookalikes from ${JSON.stringify(join(APP, 'constants/blog-data-lookalikes.ts'))}
import * as notFound from ${JSON.stringify(join(APP, 'constants/blog-data-not-found.ts'))}
import * as startups from ${JSON.stringify(join(APP, 'constants/blog-data-startups.ts'))}
import * as validators from ${JSON.stringify(join(APP, 'constants/blog-data-validators.ts'))}
console.log(JSON.stringify({ ...lookalikes, ...notFound, ...startups, ...validators }))`

type Counted = { count: number }

type Lookalikes = {
  registered: number
  takesMail: number
  refusesMail: number
  addressOnly: number
}

type Survey = {
  BLOG_LOOKALIKES: Lookalikes[]
  BLOG_LOOKALIKES_CAUGHT: number
  BLOG_LOOKALIKES_CHECK: string
  BLOG_LOOKALIKES_MADE: number
  BLOG_LOOKALIKES_NO_SUCH_ENDING: number
  BLOG_LOOKALIKES_OTHER_ENDING: number
  BLOG_NOT_FOUND_DAY: number
  BLOG_NOT_FOUND_HALF_HOUR: number
  BLOG_NOT_FOUND_HOSTS: { zones: number }[]
  BLOG_NOT_FOUND_HOUR: number
  BLOG_NOT_FOUND_ZONES: number
  BLOG_STARTUPS: number
  BLOG_STARTUPS_EARLY: { startups: number; resend: number; sendgrid: number }
  BLOG_STARTUPS_UNANSWERED: number
  BLOG_STARTUPS_WINTER_2027: number
  BLOG_STARTUP_DMARC: Counted[]
  BLOG_STARTUP_SERVICES: { id: string; startups: number }[]
  BLOG_STARTUP_SERVICES_EACH: Counted[]
  BLOG_STARTUP_YEARS: { startups: number; resend: number; sendgrid: number }[]
  BLOG_VALIDATOR_ADDRESSES: { id: string; address: string; acceptedBy: string[] }[]
}

const survey = answerOf<Survey>(DATA_SCRIPT, SITE)

const sumOf = <Row>(rows: Row[], count: (row: Row) => number): number =>
  rows.reduce((total, row) => total + count(row), 0)

const KEYBOARD = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const NEXT_KEYS = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [-1, 1],
  [1, -1],
  [1, 0],
] as const
const WRONG_ENDINGS = ['.co', '.cm', '.om', '.con', '.net', '.org', '.comm', '.cim', '.vom']
const PROVIDERS = ['gmail', 'yahoo', 'hotmail', 'outlook', 'icloud']

const keysBeside = (letter: string): string[] =>
  KEYBOARD.flatMap((row, line) => {
    const place = row.indexOf(letter)
    return place < 0
      ? []
      : NEXT_KEYS.flatMap(([down, along]) => KEYBOARD[line + down]?.[place + along] ?? [])
  })

const oneSlipFrom = (name: string): string[] => {
  const letters = [...name]
  const names = letters.flatMap((letter, at) => {
    const [before, after] = [name.slice(0, at), name.slice(at + 1)]
    return [
      before + after,
      before + letter + letter + after,
      ...(after ? [before + after[0] + letter + after.slice(1)] : []),
      ...keysBeside(letter).map((key) => before + key + after),
    ]
  })
  return [
    ...new Set(names.filter((typed) => typed !== name).map((typed) => `${typed}.com`)),
    ...WRONG_ENDINGS.map((ending) => `${name}${ending}`),
  ]
}

describe('the numbers in the posts of measurements', () => {
  test('of the startups add up', () => {
    const whole = survey.BLOG_STARTUPS
    const { BLOG_STARTUP_YEARS: years, BLOG_STARTUPS_EARLY: early } = survey
    expect(sumOf(survey.BLOG_STARTUP_SERVICES_EACH, (row) => row.count)).toBe(whole)
    expect(
      early.startups + sumOf(years, (row) => row.startups) + survey.BLOG_STARTUPS_WINTER_2027,
    ).toBe(whole)
    const silent = whole - sumOf(survey.BLOG_STARTUP_DMARC, (row) => row.count)
    expect(silent).toBeGreaterThanOrEqual(0)
    expect(silent).toBeLessThanOrEqual(survey.BLOG_STARTUPS_UNANSWERED)
    for (const id of ['resend', 'sendgrid'] as const) {
      const all = survey.BLOG_STARTUP_SERVICES.find((service) => service.id === id)?.startups ?? 0
      const dated = early[id] + sumOf(years, (row) => row[id])
      expect(all - dated).toBeGreaterThanOrEqual(0)
      expect(all - dated).toBeLessThanOrEqual(survey.BLOG_STARTUPS_WINTER_2027)
    }
  })

  test('of the lookalikes add up, and the check catches as many as the post says', async () => {
    const { BLOG_LOOKALIKES: rows, BLOG_LOOKALIKES_MADE: made } = survey
    const names = PROVIDERS.flatMap((provider) =>
      oneSlipFrom(provider).map((typed) => ({ typed, meant: `${provider}.com` })),
    )
    expect(names).toHaveLength(made)
    expect(
      sumOf(rows, (row) => row.registered) +
        survey.BLOG_LOOKALIKES_NO_SUCH_ENDING +
        survey.BLOG_LOOKALIKES_OTHER_ENDING,
    ).toBe(made)
    for (const row of rows) {
      expect(row.takesMail + row.refusesMail + row.addressOnly).toBeLessThanOrEqual(row.registered)
    }

    const folder = mkdtempSync(join(tmpdir(), 'blog-check-'))
    try {
      const file = join(folder, 'check.ts')
      writeFileSync(file, survey.BLOG_LOOKALIKES_CHECK)
      const { didYouMean } = (await import(file)) as { didYouMean: (address: string) => string | null }
      const caught = names.filter(
        ({ typed, meant }) => didYouMean(`ada@${typed}`) === `ada@${meant}`,
      )
      expect(caught).toHaveLength(survey.BLOG_LOOKALIKES_CAUGHT)
      for (const right of ['gmail.com', 'mail.com', 'ymail.com', 'cloud.com', 'example.com']) {
        expect(didYouMean(`ada@${right}`)).toBeNull()
      }
    } finally {
      rmSync(folder, { recursive: true })
    }
  })

  test('of the DNS hosts add up', () => {
    expect(sumOf(survey.BLOG_NOT_FOUND_HOSTS, (host) => host.zones)).toBeLessThanOrEqual(
      survey.BLOG_NOT_FOUND_ZONES,
    )
    expect(survey.BLOG_NOT_FOUND_HOUR).toBeLessThan(survey.BLOG_NOT_FOUND_HALF_HOUR)
    expect(survey.BLOG_NOT_FOUND_DAY).toBeLessThan(survey.BLOG_NOT_FOUND_HOUR)
  })

  test('of the validators say of ours what our rule does', () => {
    expect(
      survey.BLOG_VALIDATOR_ADDRESSES.filter(
        ({ address, acceptedBy }) => EMAIL_ADDRESS_SHAPE.test(address) !== acceptedBy.includes('ours'),
      ).map(({ address }) => address),
    ).toEqual([])
  })
})

const READING_SCRIPT = `
import { tokenize } from ${JSON.stringify(join(UI, 'components/docs/highlight.ts'))}
import { readShareOf } from ${JSON.stringify(join(UI, 'lib/read-share.ts'))}
globalThis.window = { innerHeight: 800 }
const read = (height) => (top) =>
  readShareOf({ getBoundingClientRect: () => ({ bottom: 200 + height - top }) }, top)
const kindsOf = (code, language) =>
  tokenize(code, language).flat().map(({ text, kind }) => [text.trim(), kind]).filter(([text]) => text)
console.log(JSON.stringify({
  long: [0, 700, 1400, 3000].map(read(2000)),
  short: [0, 1].map(read(300)),
  missing: readShareOf(null, 500),
  words: ['bash', 'ts', 'python', 'ruby', 'php', 'go', 'java', 'csharp', 'rust'].map((language) =>
    kindsOf('waitfor(sha256, isnew, my_if, x1return)', language).filter(([text]) => /\\w/.test(text)),
  ),
  keys: kindsOf('{ from: sender, type: kind, sent: new Date() }', 'ts'),
}))`

type Reading = {
  long: number[]
  short: number[]
  missing: number
  words: [string, string][][]
  keys: [string, string][]
}

const reading = answerOf<Reading>(READING_SCRIPT, SITE)

describe('the bar over a page to read', () => {
  test('is empty at the top and full when the end of the text reaches the foot of the window', () => {
    expect(reading.long).toEqual([0, 0.5, 1, 1])
  })

  test('is full at the first scroll of a text that ends inside the first screen', () => {
    expect(reading.short).toEqual([0, 1])
    expect(reading.missing).toBe(0)
  })
})

describe('the code in the posts', () => {
  test('is TypeScript wherever it says so', () => {
    const transpiler = new Bun.Transpiler({ loader: 'ts' })
    const samples = blog.posts.flatMap((post) => post.samples)
    expect(samples.length).toBeGreaterThan(4)
    for (const sample of samples) expect(() => transpiler.transformSync(sample)).not.toThrow()
  })

  test('colours a word whole or not at all, in every language', () => {
    for (const words of reading.words) {
      expect(words).toEqual(
        ['waitfor', 'sha256', 'isnew', 'my_if', 'x1return'].map((word) => [word, 'plain']),
      )
    }
  })

  test('takes the key of an object for a name, and a keyword for a keyword', () => {
    const kinds = Object.fromEntries(reading.keys)
    expect(kinds).toMatchObject({ from: 'plain', type: 'plain', sent: 'plain', new: 'keyword' })
  })
})
