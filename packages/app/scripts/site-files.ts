import { BLOG_DAY_START, BLOG_LANGUAGE } from '@/constants/blog'
import {
  SITE_FILES_BACKEND_ENV,
  SITE_FILES_FEED_CLOSE,
  SITE_FILES_FEED_LIMIT,
  SITE_FILES_FEED_OPEN,
  SITE_FILES_JSON_INDENT,
  SITE_FILES_LINE,
  SITE_FILES_ORIGIN_ENV,
  SITE_FILES_PICTURE,
  SITE_FILES_PICTURE_SHOWN,
  SITE_FILES_REDIRECTS,
  SITE_FILES_ROBOTS_AGENTS,
  SITE_FILES_ROBOTS_ALLOW,
  SITE_FILES_ROBOTS_BLOCKED,
  SITE_FILES_ROBOTS_HEAD,
  SITE_FILES_ROBOTS_SIGNAL,
  SITE_FILES_SITEMAP_CLOSE,
  SITE_FILES_SITEMAP_OPEN,
  SITE_FILES_XML_ENTITIES,
  SITE_FILES_XML_HEAD,
  SITE_FILES_XML_UNSAFE,
} from '@/constants/scripts'
import { SITE_SKILL_NAMES } from '@/constants/site-agent-files'
import { SITE_CHANGELOG_TRACK_DETAILS, SITE_CHANGELOG_TRACK_ORDER } from '@/constants/site-changelog'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { SITE_INDEX_NOW_FILE, SITE_INDEX_NOW_KEY } from '@/constants/site-index-now'
import { SITE_LEGAL_DAYS } from '@/constants/site-legal'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import {
  blogAuthorFor,
  blogAuthorPath,
  blogAuthors,
  blogChanged,
  blogCoverPath,
  blogPostPath,
  blogPosts,
  blogPostsBy,
  blogPostsIn,
  blogPostsTagged,
  blogTagPath,
  blogTags,
  blogTagsFor,
  blogTopicPath,
  blogTopics,
  blogTopicsFor,
} from '@/lib/blog'
import {
  siteChangelogFeedItems,
  siteChangelogNewestDay,
  siteChangelogPublished,
  siteChangelogTrackOf,
} from '@/lib/site-changelog'
import { markdownPathOf } from '@/lib/markdown'
import {
  siteAiCatalog,
  siteRegistryProof,
  siteServerCard,
  siteSkillPath,
  siteSkillsIndex,
} from '@/lib/site-agent-files'
import { siteIsOwnPage } from '@/lib/site-canonical'
import { siteApiCatalog, siteHeaderLines } from '@/lib/site-headers'
import { sitePageDays, sitePageDaysHeld, sitePageDigest } from '@/lib/site-page-days'
import {
  siteTemplateCategories,
  siteTemplates,
  siteTemplatesIn,
  templateCategoryPath,
  templateThumbPath,
} from '@/lib/templates'
import type { SiteRegistryEntry } from '@/types/interfaces/site-agent-files'
import type { SiteChangelogFeedItem } from '@/types/interfaces/site-changelog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { publicUrl } from '@repo/api/url-values'
import { m } from '@repo/messages/paraglide/messages'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const appDir = process.cwd()
const outDir = join(appDir, SYSTEM_PATHS.BUILD_CLIENT_DIR)
const origin = publicUrl(process.env[SITE_FILES_ORIGIN_ENV] ?? '')
const backend = publicUrl(process.env[SITE_FILES_BACKEND_ENV] ?? '')
const listed = JSON.parse(
  readFileSync(join(appDir, SYSTEM_PATHS.PRERENDER_ROUTES_FILE), 'utf8'),
) as string[]

const pages = [...new Set([APP_PATHS.HOME, ...listed])]

const ownPages = pages.filter(siteIsOwnPage)

const safe = (text: string): string =>
  text.replace(SITE_FILES_XML_UNSAFE, (sign) => SITE_FILES_XML_ENTITIES[sign] ?? sign)

const write = (file: string, lines: string[]): void => {
  const target = join(outDir, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, `${lines.join(SITE_FILES_LINE)}${SITE_FILES_LINE}`)
}

const writeText = (file: string, text: string): void => {
  const target = join(outDir, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, text)
}

const writeJson = (file: string, value: object): void =>
  write(file, [JSON.stringify(value, null, SITE_FILES_JSON_INDENT)])

const newest = (days: string[]): string | null => [...days].sort().at(-1) ?? null

const picturesOn = (path: string): string[] => {
  const post = blogPosts().find((candidate) => blogPostPath(candidate) === path)
  if (post) return [blogCoverPath(post)]
  if (path === APP_PATHS.BLOG) return blogPosts().map(blogCoverPath)
  const category = siteTemplateCategories().find(
    (candidate) => templateCategoryPath(candidate) === path,
  )
  if (category) return siteTemplatesIn(category).map(templateThumbPath)
  return path === APP_PATHS.TEMPLATES ? siteTemplates().map(templateThumbPath) : []
}

const changedOn = (path: string): string | null => {
  const post = blogPosts().find((candidate) => blogPostPath(candidate) === path)
  if (post) return blogChanged(post)
  if (path === APP_PATHS.BLOG) return newest(blogPosts().map(blogChanged))
  const topic = blogTopics().find((candidate) => blogTopicPath(candidate) === path)
  if (topic) return newest(blogPostsIn(topic).map(blogChanged))
  const tag = blogTags().find((candidate) => blogTagPath(candidate) === path)
  if (tag) return newest(blogPostsTagged(tag).map(blogChanged))
  const author = blogAuthors().find((candidate) => blogAuthorPath(candidate) === path)
  if (author) return newest(blogPostsBy(author).map(blogChanged))
  const track = siteChangelogTrackOf(path)
  return track ? siteChangelogNewestDay(track) : (SITE_LEGAL_DAYS[path] ?? null)
}

const changelogFeed = (
  file: string,
  self: string,
  page: string,
  title: string,
  description: string,
  items: SiteChangelogFeedItem[],
): void =>
  write(file, [
    SITE_FILES_XML_HEAD,
    SITE_FILES_FEED_OPEN,
    '  <channel>',
    `    <title>${safe(title)}</title>`,
    `    <link>${safe(`${origin}${page}`)}</link>`,
    `    <description>${safe(description)}</description>`,
    `    <language>${BLOG_LANGUAGE}</language>`,
    ...(items[0] ? [`    <lastBuildDate>${new Date(`${items[0].day}${BLOG_DAY_START}`).toUTCString()}</lastBuildDate>`] : []),
    `    <atom:link href="${safe(`${origin}${self}`)}" rel="self" type="application/rss+xml" />`,
    ...items.slice(0, SITE_FILES_FEED_LIMIT).flatMap((item) => [
      '    <item>',
      `      <title>${safe(item.title)}</title>`,
      `      <link>${safe(item.link)}</link>`,
      `      <guid isPermaLink="true">${safe(item.link)}</guid>`,
      `      <pubDate>${new Date(`${item.day}${BLOG_DAY_START}`).toUTCString()}</pubDate>`,
      `      <category>${safe(item.category)}</category>`,
      `      <description>${safe(item.html)}</description>`,
      '    </item>',
    ]),
    '  </channel>',
    SITE_FILES_FEED_CLOSE,
  ])

if (!existsSync(outDir)) {
  console.error(`${SYSTEM_PATHS.BUILD_CLIENT_DIR} is not there. Build the site first.`)
  process.exit(1)
}

const blocked = SITE_FILES_ROBOTS_BLOCKED.map((path) => `Disallow: ${path}`)

write(SYSTEM_PATHS.ROBOTS_FILE, [
  ...SITE_FILES_ROBOTS_HEAD,
  ...blocked,
  '',
  ...SITE_FILES_ROBOTS_AGENTS.map((agent) => `User-agent: ${agent}`),
  SITE_FILES_ROBOTS_SIGNAL,
  SITE_FILES_ROBOTS_ALLOW,
  ...blocked,
  ...(origin ? ['', `Sitemap: ${origin}${APP_PATHS.SITEMAP}`] : []),
])

copyFileSync(
  join(appDir, SYSTEM_PATHS.SERVER_INSTALLER_SOURCE),
  join(outDir, SYSTEM_PATHS.INSTALLER_FILE),
)

if (origin) {
  write(SYSTEM_PATHS.HEADERS_FILE, [
    readFileSync(join(appDir, SYSTEM_PATHS.PUBLIC_DIR, SYSTEM_PATHS.HEADERS_FILE), 'utf8').trimEnd(),
    ...siteHeaderLines(origin),
  ])

  if (backend) {
    writeJson(SYSTEM_PATHS.API_CATALOG_FILE, siteApiCatalog(origin, backend))
  }

  write(SYSTEM_PATHS.REDIRECTS_FILE, SITE_FILES_REDIRECTS)

  const registered = JSON.parse(
    readFileSync(join(appDir, SYSTEM_PATHS.MCP_REGISTRY_SOURCE), 'utf8'),
  ) as SiteRegistryEntry
  writeJson(SYSTEM_PATHS.AI_CATALOG_FILE, siteAiCatalog(origin, registered))
  writeJson(SYSTEM_PATHS.MCP_SERVER_CARD_FILE, siteServerCard(origin, registered))
  const proof = siteRegistryProof(origin)
  if (proof) write(SYSTEM_PATHS.MCP_REGISTRY_PROOF_FILE, [proof])

  const skills = SITE_SKILL_NAMES.map((name) => {
    const text = readFileSync(
      join(appDir, SYSTEM_PATHS.AGENT_SKILLS_SOURCE, name, SYSTEM_PATHS.AGENT_SKILL_FILE),
      'utf8',
    )
    writeText(siteSkillPath(name), text)
    return text
  })
  writeJson(SYSTEM_PATHS.AGENT_SKILLS_FILE, siteSkillsIndex(skills))

  const digests = Object.fromEntries(
    pages.flatMap((path) => {
      const twin = join(outDir, markdownPathOf(path))
      return existsSync(twin) ? [[path, sitePageDigest(readFileSync(twin, 'utf8'))]] : []
    }),
  )
  const held = await sitePageDaysHeld(origin)
  const { days, changed } = sitePageDays(digests, held, new Date())
  writeJson(SYSTEM_PATHS.PAGE_DAYS_FILE, days)
  writeFileSync(
    join(appDir, SYSTEM_PATHS.CHANGED_PAGES_FILE),
    JSON.stringify({ origin, paths: changed.filter(siteIsOwnPage) }),
  )
  writeText(SITE_INDEX_NOW_FILE, SITE_INDEX_NOW_KEY)

  write(SYSTEM_PATHS.SITEMAP_FILE, [
    SITE_FILES_XML_HEAD,
    SITE_FILES_SITEMAP_OPEN,
    ...ownPages.map((path) => {
      const day = changedOn(path) ?? days[path]?.day
      const images = picturesOn(path).map(
        (picture) =>
          `<image:image><image:loc>${safe(`${origin}${picture}`)}</image:loc></image:image>`,
      )
      return `  <url><loc>${safe(`${origin}${path}`)}</loc>${day ? `<lastmod>${day}</lastmod>` : ''}${images.join('')}</url>`
    }),
    SITE_FILES_SITEMAP_CLOSE,
  ])

  const title = m['blog.feedTitle']({ product: PRODUCT_NAME })
  write(SYSTEM_PATHS.BLOG_FEED_FILE, [
    SITE_FILES_XML_HEAD,
    SITE_FILES_FEED_OPEN,
    '  <channel>',
    `    <title>${safe(title)}</title>`,
    `    <link>${safe(`${origin}${APP_PATHS.BLOG}`)}</link>`,
    `    <description>${safe(m['blog.metaLine']({ product: PRODUCT_NAME }))}</description>`,
    `    <language>${BLOG_LANGUAGE}</language>`,
    `    <atom:link href="${safe(`${origin}${APP_PATHS.BLOG_FEED}`)}" rel="self" type="application/rss+xml" />`,
    ...blogPosts()
      .slice(0, SITE_FILES_FEED_LIMIT)
      .flatMap((post) => {
        const link = safe(`${origin}${blogPostPath(post)}`)
        return [
          '    <item>',
          `      <title>${safe(post.title)}</title>`,
          `      <link>${link}</link>`,
          `      <guid isPermaLink="true">${link}</guid>`,
          `      <pubDate>${new Date(`${post.published}${BLOG_DAY_START}`).toUTCString()}</pubDate>`,
          `      <dc:creator>${safe(blogAuthorFor(post).name)}</dc:creator>`,
          ...[...blogTopicsFor(post), ...blogTagsFor(post)].map(
            (group) => `      <category>${safe(group.label())}</category>`,
          ),
          `      <description>${safe(post.description)}</description>`,
          '    </item>',
        ]
      }),
    '  </channel>',
    SITE_FILES_FEED_CLOSE,
  ])

  const everything = SITE_CHANGELOG_TRACK_DETAILS[SITE_CHANGELOG_TRACKS.PLATFORM]
  changelogFeed(
    join(SYSTEM_PATHS.CHANGELOG_DIR, SYSTEM_PATHS.RSS_FILE),
    everything.feed,
    everything.path,
    everything.feedTitle(),
    m['site.changelog.feedLine']({ product: PRODUCT_NAME }),
    siteChangelogFeedItems(null, origin),
  )
  for (const track of SITE_CHANGELOG_TRACK_ORDER) {
    const detail = SITE_CHANGELOG_TRACK_DETAILS[track]
    if (detail.feed === everything.feed) continue
    changelogFeed(
      join(SYSTEM_PATHS.CHANGELOG_DIR, track, SYSTEM_PATHS.RSS_FILE),
      detail.feed,
      detail.path,
      detail.feedTitle(),
      detail.description(siteChangelogPublished(detail)),
      siteChangelogFeedItems(track, origin),
    )
  }
}

const unpictured = origin
  ? pages.flatMap((path) => {
      const file = join(outDir, path, SYSTEM_PATHS.PAGE_HTML_FILE)
      if (!existsSync(file)) return []
      const picture = SITE_FILES_PICTURE.exec(readFileSync(file, 'utf8'))?.[1]
      if (!picture || !picture.startsWith(origin)) return []
      return existsSync(join(outDir, picture.slice(origin.length))) ? [] : [`${path} (${picture})`]
    })
  : []

if (unpictured.length > 0) {
  console.error(
    `site files: ${unpictured.length} pages name a share picture the build does not hold: ${unpictured.slice(0, SITE_FILES_PICTURE_SHOWN).join(', ')}. Draw them with bun run share:pictures.`,
  )
  process.exit(1)
}

console.log(
  origin
    ? `site files: robots, the headers, the installer, ${backend ? 'the API catalog, ' : ''}the files for agents, a sitemap of ${ownPages.length} pages (${pages.length - ownPages.length} more name one of them as the page to show), the blog feed and the changelog feeds`
    : `site files: robots and the installer only, because ${SITE_FILES_ORIGIN_ENV} is empty`,
)
