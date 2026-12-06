import { BLOG_DAY_START, BLOG_LANGUAGE } from '@/constants/blog'
import {
  SITE_FILES_FEED_CLOSE,
  SITE_FILES_FEED_LIMIT,
  SITE_FILES_FEED_OPEN,
  SITE_FILES_LINE,
  SITE_FILES_ORIGIN_ENV,
  SITE_FILES_PICTURE,
  SITE_FILES_PICTURE_SHOWN,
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
import { SYSTEM_PATHS } from '@/constants/system-paths'
import {
  blogAuthorFor,
  blogAuthorPath,
  blogAuthors,
  blogChanged,
  blogPostPath,
  blogPosts,
  blogPostsBy,
} from '@/lib/blog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { publicUrl } from '@repo/api/url-values'
import { m } from '@repo/messages/paraglide/messages'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const appDir = process.cwd()
const outDir = join(appDir, SYSTEM_PATHS.BUILD_CLIENT_DIR)
const origin = publicUrl(process.env[SITE_FILES_ORIGIN_ENV] ?? '')
const listed = JSON.parse(
  readFileSync(join(appDir, SYSTEM_PATHS.PRERENDER_ROUTES_FILE), 'utf8'),
) as string[]

const pages = [...new Set([APP_PATHS.HOME, ...listed])]

const safe = (text: string): string =>
  text.replace(SITE_FILES_XML_UNSAFE, (sign) => SITE_FILES_XML_ENTITIES[sign] ?? sign)

const write = (file: string, lines: string[]): void => {
  const target = join(outDir, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, `${lines.join(SITE_FILES_LINE)}${SITE_FILES_LINE}`)
}

const newest = (days: string[]): string | null => [...days].sort().at(-1) ?? null

const changedOn = (path: string): string | null => {
  const post = blogPosts().find((candidate) => blogPostPath(candidate) === path)
  if (post) return blogChanged(post)
  if (path === APP_PATHS.BLOG) return newest(blogPosts().map(blogChanged))
  const author = blogAuthors().find((candidate) => blogAuthorPath(candidate) === path)
  return author ? newest(blogPostsBy(author).map(blogChanged)) : null
}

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

if (origin) {
  write(SYSTEM_PATHS.SITEMAP_FILE, [
    SITE_FILES_XML_HEAD,
    SITE_FILES_SITEMAP_OPEN,
    ...pages.map((path) => {
      const day = changedOn(path)
      return `  <url><loc>${safe(`${origin}${path}`)}</loc>${day ? `<lastmod>${day}</lastmod>` : ''}</url>`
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
          `      <title>${safe(post.title())}</title>`,
          `      <link>${link}</link>`,
          `      <guid isPermaLink="true">${link}</guid>`,
          `      <pubDate>${new Date(`${post.published}${BLOG_DAY_START}`).toUTCString()}</pubDate>`,
          `      <dc:creator>${safe(blogAuthorFor(post).name)}</dc:creator>`,
          `      <category>${safe(post.topic())}</category>`,
          `      <description>${safe(post.description())}</description>`,
          '    </item>',
        ]
      }),
    '  </channel>',
    SITE_FILES_FEED_CLOSE,
  ])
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
    ? `site files: robots, a sitemap of ${pages.length} pages and the blog feed`
    : `site files: robots only, because ${SITE_FILES_ORIGIN_ENV} is empty`,
)
