import {
  SITE_FILES_BACKEND_ENV,
  SITE_FILES_LINE,
  SITE_FILES_ORIGIN_ENV,
  SITE_MARKDOWN_ADDRESS,
  SITE_MARKDOWN_DESCRIPTION_MAX,
  SITE_MARKDOWN_DOCS_PREFIX,
  SITE_MARKDOWN_FULL_GROUPS,
  SITE_MARKDOWN_GROUPS,
  SITE_MARKDOWN_LINK,
  SITE_MARKDOWN_PAGE_BREAK,
  SITE_MARKDOWN_PLAIN_START,
  SITE_MARKDOWN_TITLE,
} from '@/constants/scripts'
import { DOCS_BASH, DOCS_MARKDOWN_GAP } from '@/constants/docs'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { BLOG_POSTS } from '@/constants/blog-posts'
import { blogPostPath } from '@/lib/blog'
import { blogPostMarkdown } from '@/lib/blog-markdown'
import { fenced } from '@/lib/docs-markdown'
import { docsMarkdownAt } from '@/lib/docs-markdown-at'
import { markdownPathOf } from '@/lib/markdown'
import { siteSkillPath } from '@/lib/site-agent-files'
import { siteChangelogMarkdown, siteChangelogTrackOf } from '@/lib/site-changelog'
import { siteDescriptionOf, siteMarkdownOf, siteTitleOf } from '@/lib/site-markdown'
import { siteHtmlTree } from '@/scripts/site-html-tree'
import { PRODUCT_NAMESAKE } from '@/constants/product-namesake'
import type { SiteMarkdownEntry } from '@/types/interfaces/scripts'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { mcpAddressOf } from '@repo/api/constants/mcp-address'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { publicUrl } from '@repo/api/url-values'
import { m } from '@repo/messages/paraglide/messages'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_PAGE_CLI } from '@/constants/docs-pages-cli'
import { DOCS_GUIDE_HEADS } from '@/constants/docs-guide-heads'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { SITE_SKILL_INSTALL, SITE_SKILL_NAMES } from '@/constants/site-agent-files'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { DOCS_SAMPLE_EMAILS_SEND } from '@/constants/docs-samples/emails.generated'

const appDir = process.cwd()
const outDir = join(appDir, SYSTEM_PATHS.BUILD_CLIENT_DIR)
const origin = publicUrl(process.env[SITE_FILES_ORIGIN_ENV] ?? '')
const backend = publicUrl(process.env[SITE_FILES_BACKEND_ENV] ?? '')
const listed = JSON.parse(
  readFileSync(join(appDir, SYSTEM_PATHS.PRERENDER_ROUTES_FILE), 'utf8'),
) as string[]

const pages = [...new Set([APP_PATHS.HOME, ...listed])]

const prerendered = listed.some(
  (path) =>
    path !== APP_PATHS.HOME && existsSync(join(outDir, path, SYSTEM_PATHS.PAGE_HTML_FILE)),
)

const write = (file: string, text: string): void => {
  const target = join(outDir, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, `${text}${SITE_FILES_LINE}`)
}

const twinOf = (path: string): string => markdownPathOf(path)

const typedOf = (path: string): string | null => {
  if (path === APP_PATHS.DOCS || path.startsWith(SITE_MARKDOWN_DOCS_PREFIX)) {
    return docsMarkdownAt(path, origin)
  }
  const post = BLOG_POSTS.find((candidate) => blogPostPath(candidate) === path)
  if (post) return blogPostMarkdown(post, origin)
  const track = siteChangelogTrackOf(path)
  return track ? siteChangelogMarkdown(track, origin) : null
}

const plain = (text: string): string => text.replace(SITE_MARKDOWN_LINK, '$1')

const clipped = (text: string): string =>
  text.length > SITE_MARKDOWN_DESCRIPTION_MAX
    ? `${text.slice(0, SITE_MARKDOWN_DESCRIPTION_MAX).trimEnd()}...`
    : text

const leadOf = (markdown: string): string =>
  clipped(
    plain(
      markdown
        .split(DOCS_MARKDOWN_GAP)
        .slice(1)
        .find((block) => SITE_MARKDOWN_PLAIN_START.test(block)) ?? '',
    ).replaceAll(SITE_FILES_LINE, ' '),
  )

if (!existsSync(outDir)) {
  console.error(`${SYSTEM_PATHS.BUILD_CLIENT_DIR} is not there. Build the site first.`)
  process.exit(1)
}

const entries: SiteMarkdownEntry[] = []
const texts = new Map<string, string>()
const unrendered: string[] = []
const empty: string[] = []

for (const path of pages) {
  const typed = typedOf(path)
  const file = join(outDir, path, SYSTEM_PATHS.PAGE_HTML_FILE)
  const rendered = existsSync(file) && (path !== APP_PATHS.HOME || listed.length === 0 || prerendered)
  const tree = rendered ? await siteHtmlTree(readFileSync(file, 'utf8')) : null
  const drawn = typed === null && tree ? siteMarkdownOf(tree, origin) : ''
  const markdown = typed ?? drawn
  if (!markdown.trim()) {
    if (typed === null && tree) empty.push(path)
    else unrendered.push(path)
    continue
  }
  const title =
    SITE_MARKDOWN_TITLE.exec(markdown)?.[1] ?? (tree ? siteTitleOf(tree) : '') ?? path
  const text = SITE_MARKDOWN_TITLE.test(markdown) ? markdown : `# ${title}${DOCS_MARKDOWN_GAP}${markdown}`
  write(twinOf(path), text)
  texts.set(path, text)
  entries.push({
    path,
    title: plain(title),
    description: (tree ? siteDescriptionOf(tree) : '') || leadOf(text),
  })
}

const firstCall = backend
  ? fenced(
      DOCS_BASH,
      DOCS_SAMPLE_EMAILS_SEND.example.curl.replaceAll(SITE_MARKDOWN_ADDRESS, backend),
    )
  : null

const java = siteNpmRelease(SITE_CHANGELOG_TRACKS.JAVA)

const line = (entry: SiteMarkdownEntry): string =>
  `- [${entry.title}](${origin}${twinOf(entry.path)})${entry.description ? `: ${entry.description}` : ''}`

write(
  SYSTEM_PATHS.LLMS_FILE,
  [
    `# ${PRODUCT_NAME}`,
    `> ${m['site.llms.summary']({ product: PRODUCT_NAME })}`,
    m['site.llms.name'](PRODUCT_NAMESAKE),
    m['site.llms.note'](),
    ...(firstCall ? [m['site.llms.first'](), firstCall] : []),
    `## ${m['site.llms.start']()}`,
    [
      ...entries.filter((entry) => entry.path === APP_PATHS.DOCS).map(line),
      `- [${m['site.llms.full']()}](${origin}${APP_PATHS.LLMS_FULL}): ${m['site.llms.fullLine']()}`,
      ...(backend
        ? [
            `- [${m['site.llms.openapi']()}](${backend}${API_PATHS.DASHBOARD_OPENAPI}): ${m['site.llms.openapiLine']()}`,
            `- [${m['site.llms.mcp']()}](${mcpAddressOf(backend)}): ${m['site.llms.mcpLine']()}`,
          ]
        : []),
      ...SITE_SKILL_NAMES.map(
        (name) =>
          `- [${m['site.llms.skill']()}](${origin}${siteSkillPath(name)}): ${m['site.llms.skillLine']({ install: SITE_SKILL_INSTALL })}`,
      ),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
        ? [
            `- [${m['site.llms.sdk']()}](${origin}${twinOf(docsPagePath(DOCS_HEADS.SDK.slug))}): ${m['site.llms.sdkLine']({ install: `npm install ${DOCS_FACTS.sdk.package}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.PYTHON)
        ? [
            `- [${m['site.llms.python']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.PYTHON.slug))}): ${m['site.llms.sdkLine']({ install: `pip install ${DOCS_FACTS.languages.python.package}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.RUBY)
        ? [
            `- [${m['site.llms.ruby']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.RUBY.slug))}): ${m['site.llms.rubyLine']({ install: `gem install ${DOCS_FACTS.languages.ruby.package}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.GO)
        ? [
            `- [${m['site.llms.go']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.GO.slug))}): ${m['site.llms.goLine']({ install: `go get ${DOCS_FACTS.languages.go.package}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.PHP)
        ? [
            `- [${m['site.llms.php']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.PHP.slug))}): ${m['site.llms.phpLine']({ install: `composer require ${DOCS_FACTS.languages.php.package}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.LARAVEL)
        ? [
            `- [${m['site.llms.laravel']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.LARAVEL.slug))}): ${m['site.llms.laravelLine']({ install: `composer require ${DOCS_FACTS.laravel.package}` })}`,
          ]
        : []),
      ...(java
        ? [
            `- [${m['site.llms.java']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.JAVA.slug))}): ${m['site.llms.javaLine']({ install: `${DOCS_FACTS.languages.java.package}:${java.version}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.DOTNET)
        ? [
            `- [${m['site.llms.dotnet']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.DOTNET.slug))}): ${m['site.llms.dotnetLine']({ install: `dotnet add package ${DOCS_FACTS.languages.dotnet.package}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.RUST)
        ? [
            `- [${m['site.llms.rust']()}](${origin}${twinOf(docsPagePath(DOCS_GUIDE_HEADS.RUST.slug))}): ${m['site.llms.rustLine']({ install: `cargo add ${DOCS_FACTS.languages.rust.package}` })}`,
          ]
        : []),
      ...(siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
        ? [
            `- [${m['site.llms.cli']()}](${origin}${twinOf(docsPagePath(DOCS_PAGE_CLI.slug))}): ${m['site.llms.cliLine']({ install: `npm install --global ${DOCS_FACTS.cli.package}` })}`,
          ]
        : []),
      `- [${m['site.llms.sitemap']()}](${origin}${APP_PATHS.SITEMAP}): ${m['site.llms.sitemapLine']()}`,
      `- [${m['site.llms.feed']()}](${origin}${APP_PATHS.BLOG_FEED}): ${m['site.llms.feedLine']()}`,
      `- [${m['site.llms.changelogFeed']()}](${origin}${APP_PATHS.CHANGELOG_FEED}): ${m['site.llms.changelogFeedLine']()}`,
    ].join(SITE_FILES_LINE),
    ...SITE_MARKDOWN_GROUPS.flatMap((group) => {
      const held = entries.filter(
        (entry) => entry.path !== APP_PATHS.DOCS && group.holds(entry.path),
      )
      return held.length > 0 ? [`## ${group.title()}`, held.map(line).join(SITE_FILES_LINE)] : []
    }),
  ].join(DOCS_MARKDOWN_GAP),
)

write(
  SYSTEM_PATHS.LLMS_FULL_FILE,
  SITE_MARKDOWN_GROUPS.filter((group) => SITE_MARKDOWN_FULL_GROUPS.includes(group.id))
    .flatMap((group) => entries.filter((entry) => group.holds(entry.path)))
    .map((entry) => texts.get(entry.path) ?? '')
    .join(SITE_MARKDOWN_PAGE_BREAK),
)

if (empty.length > 0) {
  console.error(
    `site markdown: ${empty.length} pages were rendered but gave no Markdown: ${empty.slice(0, 8).join(', ')}`,
  )
  process.exit(1)
}

console.log(
  `site markdown: ${entries.length} pages as Markdown, ${SYSTEM_PATHS.LLMS_FILE} and ${SYSTEM_PATHS.LLMS_FULL_FILE}${
    unrendered.length > 0
      ? `. ${unrendered.length} pages have no HTML in this build, so they have no Markdown either`
      : ''
  }`,
)
