import { BLOG_AUTHORS } from '@/constants/blog-authors'
import { BLOG_POSTS } from '@/constants/blog-posts'
import { DOCS_LINKS, DOCS_NAV_LINKS } from '@/constants/docs-nav'
import { HOMEPAGE_SITE_MENUS, HOMEPAGE_SITE_PAGES } from '@/constants/homepage-site'
import { SITE_CHANGELOG_TRACK_LINKS } from '@/constants/site-changelog-sets'
import { SITE_TOOL_LINKS } from '@/constants/site-tools'
import {
  BLOG_CHECK_DAY,
  BLOG_CHECK_EM_DASH,
  BLOG_CHECK_GROUP_LINE_LONGEST,
  BLOG_CHECK_GROUP_LINE_SHORTEST,
  BLOG_CHECK_GROUP_POSTS,
  BLOG_CHECK_INSIDE,
  BLOG_CHECK_PLAIN_TAGS,
  BLOG_CHECK_PROBLEMS,
  BLOG_CHECK_RESERVED_SLUGS,
  BLOG_CHECK_SECURE,
  BLOG_CHECK_SLUG,
  BLOG_CHECK_TAG,
  PRERENDER_CHECK_FLAG,
  PRERENDER_COMMAND,
  PRERENDER_SKIPPED,
  TEMPLATE_CHECK_PROBLEMS,
  TEMPLATE_SHOTS_RESERVED,
} from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import {
  blogAuthorPath,
  blogAuthorPhoto,
  blogAuthors,
  blogCoverLargePath,
  blogCoverPath,
  blogPostPath,
  blogTagPath,
  blogTags,
  blogTopicPath,
  blogTopics,
} from '@/lib/blog'
import { blogCopy, blogHeadsSource } from '@/lib/blog-text'
import { homepageSiteLinks } from '@/lib/homepage-site'
import { siteChangelogProblems } from '@/lib/site-changelog'
import { siteReleasesSource, siteSharePathsSource } from '@/lib/site-generated'
import {
  siteTemplateCategories,
  siteTemplateLooks,
  siteTemplates,
  templateCardPath,
  templateCategoryPath,
  templatePath,
  templatePreviewPath,
  templateThumbPath,
} from '@/lib/templates'
import type { BlogGroup, BlogPost } from '@/types/interfaces/blog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const appDir = process.cwd()
const check = process.argv.includes(PRERENDER_CHECK_FLAG)
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)

const found = (failed: boolean, problem: string): string | null => (failed ? problem : null)

const isDay = (value: string): boolean =>
  BLOG_CHECK_DAY.test(value) && !Number.isNaN(Date.parse(value))

const problemsOf = (post: BlogPost): Array<string | null> => {
  const copy = blogCopy(post)
  const known = new Set([...BLOG_CHECK_PLAIN_TAGS, ...Object.keys(DOCS_LINKS), ...Object.keys(post.links)])
  const tags = copy.flatMap((text) => [...text.matchAll(BLOG_CHECK_TAG)].map((match) => match[1] ?? ''))
  const covers = [blogCoverPath(post), blogCoverLargePath(post)]
  const targets = [...Object.values(post.links), ...post.references.map((reference) => reference.url)]

  return [
    found(!BLOG_CHECK_SLUG.test(post.slug), BLOG_CHECK_PROBLEMS.slug),
    found(BLOG_CHECK_RESERVED_SLUGS.includes(post.slug), BLOG_CHECK_PROBLEMS.reserved),
    found(
      BLOG_POSTS.filter((other) => other.slug === post.slug).length > 1,
      BLOG_CHECK_PROBLEMS.shared,
    ),
    found(!isDay(post.published), BLOG_CHECK_PROBLEMS.published),
    found(Boolean(post.updated) && !isDay(post.updated ?? ''), BLOG_CHECK_PROBLEMS.updated),
    found(Boolean(post.updated) && (post.updated ?? '') < post.published, BLOG_CHECK_PROBLEMS.order),
    found(!(post.author in BLOG_AUTHORS), BLOG_CHECK_PROBLEMS.author),
    found(new Set(post.topics).size < post.topics.length, BLOG_CHECK_PROBLEMS.topics),
    found(new Set(post.tags).size < post.tags.length, BLOG_CHECK_PROBLEMS.tags),
    found(post.tldr().length === 0, BLOG_CHECK_PROBLEMS.summary),
    found(
      copy.some((text) => text.includes(BLOG_CHECK_EM_DASH)),
      BLOG_CHECK_PROBLEMS.emDash,
    ),
    ...[...new Set(tags)].map((tag) => found(!known.has(tag), BLOG_CHECK_PROBLEMS.tag(tag))),
    ...targets.map((target) =>
      found(
        !target.startsWith(BLOG_CHECK_INSIDE) && !target.startsWith(BLOG_CHECK_SECURE),
        BLOG_CHECK_PROBLEMS.target(target),
      ),
    ),
    ...covers.map((cover) =>
      found(!existsSync(publicFile(cover)), BLOG_CHECK_PROBLEMS.cover(cover)),
    ),
  ]
}

const groups: Array<[group: BlogGroup, count: number]> = [
  ...blogTopics().map((topic): [BlogGroup, number] => [
    topic,
    BLOG_POSTS.filter((post) => post.topics.includes(topic.id)).length,
  ]),
  ...blogTags().map((tag): [BlogGroup, number] => [
    tag,
    BLOG_POSTS.filter((post) => post.tags.includes(tag.id)).length,
  ]),
]

const groupProblemsOf = (group: BlogGroup, count: number): Array<string | null> => {
  const { length } = group.line()

  return [
    found(count < BLOG_CHECK_GROUP_POSTS, BLOG_CHECK_PROBLEMS.groupPosts(count)),
    found(
      length < BLOG_CHECK_GROUP_LINE_SHORTEST || length > BLOG_CHECK_GROUP_LINE_LONGEST,
      BLOG_CHECK_PROBLEMS.groupLine(length),
    ),
    found(
      groups.filter(([other]) => other.label() === group.label()).length > 1,
      BLOG_CHECK_PROBLEMS.groupLabel,
    ),
  ]
}

const problems = [
  ...BLOG_POSTS.flatMap((post) =>
    problemsOf(post)
      .filter((problem) => problem !== null)
      .map((problem) => `${post.slug}: ${problem}`),
  ),
  ...groups.flatMap(([group, count]) =>
    groupProblemsOf(group, count)
      .filter((problem) => problem !== null)
      .map((problem) => `${group.id}: ${problem}`),
  ),
  ...blogAuthors()
    .map((author) => {
      const photo = blogAuthorPhoto(author)
      return found(
        Boolean(photo) && !existsSync(publicFile(photo ?? '')),
        `${author.id}: ${BLOG_CHECK_PROBLEMS.photo(photo ?? '')}`,
      )
    })
    .filter((problem) => problem !== null),
]

if (problems.length > 0) {
  console.error(['The blog has problems:', ...problems.map((problem) => `  ${problem}`)].join('\n'))
  process.exit(1)
}

const templateProblems = siteTemplates().flatMap((template) =>
  [
    found(TEMPLATE_SHOTS_RESERVED.includes(template.id), TEMPLATE_CHECK_PROBLEMS.reserved),
    ...siteTemplateLooks().map((look) => templatePreviewPath(template, look)).map((file) =>
      found(!existsSync(publicFile(file)), TEMPLATE_CHECK_PROBLEMS.preview(file)),
    ),
    ...[templateThumbPath(template), templateCardPath(template)].map((file) =>
      found(!existsSync(publicFile(file)), TEMPLATE_CHECK_PROBLEMS.picture(file)),
    ),
  ]
    .filter((problem) => problem !== null)
    .map((problem) => `${template.id}: ${problem}`),
)

if (templateProblems.length > 0) {
  console.error(
    ['The templates have problems:', ...templateProblems.map((problem) => `  ${problem}`)].join('\n'),
  )
  process.exit(1)
}

const changelogProblems = siteChangelogProblems()

if (changelogProblems.length > 0) {
  console.error(
    ['The changelog has problems:', ...changelogProblems.map((problem) => `  ${problem}`)].join('\n'),
  )
  process.exit(1)
}

const sitePaths = [
  ...HOMEPAGE_SITE_MENUS.flatMap((menu) => homepageSiteLinks(menu)),
  ...HOMEPAGE_SITE_PAGES,
  ...SITE_CHANGELOG_TRACK_LINKS,
  ...SITE_TOOL_LINKS,
].flatMap((link) => (link.to ? [link.to] : []))

const paths = [
  ...new Set([
    APP_PATHS.HOME,
    ...sitePaths,
    ...DOCS_NAV_LINKS.map((link) => link.to),
    APP_PATHS.BLOG,
    ...BLOG_POSTS.map(blogPostPath),
    ...blogTopics().map(blogTopicPath),
    ...blogTags().map(blogTagPath),
    ...blogAuthors().map(blogAuthorPath),
    ...siteTemplateCategories().map(templateCategoryPath),
    ...siteTemplates().map(templatePath),
  ]),
]
  .filter((path) => !PRERENDER_SKIPPED.includes(path))
  .sort()

const written: Array<[file: string, next: string]> = [
  [SYSTEM_PATHS.PRERENDER_ROUTES_FILE, `${JSON.stringify(paths, null, 2)}\n`],
  [SYSTEM_PATHS.BLOG_HEADS_FILE, blogHeadsSource()],
  [SYSTEM_PATHS.SITE_RELEASES_FILE, siteReleasesSource()],
  [SYSTEM_PATHS.SITE_SHARE_PATHS_FILE, siteSharePathsSource()],
]

const stale = written.filter(([name, next]) => {
  const file = join(appDir, name)
  return (existsSync(file) ? readFileSync(file, 'utf8') : '') !== next
})

if (check && stale.length > 0) {
  console.error(`${stale.map(([name]) => name).join(', ')}: stale. Run: ${PRERENDER_COMMAND}`)
  process.exit(1)
}

for (const [name, next] of stale) writeFileSync(join(appDir, name), next)

const releasesMoved = stale.some(([name]) => name === SYSTEM_PATHS.SITE_RELEASES_FILE)

if (releasesMoved) {
  const again = Bun.spawnSync(process.argv, { stdout: 'inherit', stderr: 'inherit' })
  process.exit(again.exitCode)
}

console.log(`prerender paths: ${paths.length} pages${stale.length === 0 ? ', unchanged' : ''}`)
