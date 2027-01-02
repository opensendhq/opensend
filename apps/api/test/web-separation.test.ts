import { describe, expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const APP_ROOT = join(REPO, 'apps/dashboard/app/root.tsx')
const DASHBOARD_LAYOUT = join(REPO, 'packages/app/app/dashboard/layout.tsx')
const APP_PAGES = join(REPO, 'packages/app/app/dashboard')
const ACCOUNT_PAGES = new Set(['invitation', 'password-reset', 'profile', 'setup', 'sign-in'])
const BUILD_SCRIPT = join(import.meta.dir, 'web-separation.build.ts')
const BUILD_TIMEOUT_MS = 120_000
const SITE_ROUTES = join(REPO, 'apps/web/app')
const SITE_PAGES = ['home.tsx', 'site.tsx', 'pricing.tsx']
const BLOG_PAGES = ['blog/index.tsx', 'blog/post.tsx', 'blog/tag.tsx', 'blog/topic.tsx']
const DOCS_TOPIC = 'docs/topic.tsx'
const DOCS_REFERENCE_ROUTES = ['docs/method.tsx', 'docs/resource.tsx']
const DOCS_PAGES = join(REPO, 'packages/app/constants/docs-pages.ts')
const DOCS_GUIDES = ['javascript', 'languages', 'frameworks', 'platforms'].map((name) =>
  join(REPO, `packages/app/constants/docs-guides-${name}.ts`),
)
const DOCS_REFERENCE = /^packages\/app\/constants\/docs-(methods|samples)(\/[a-z-]+)?\.generated\.ts$/
const DOCS_METHODS = /^packages\/app\/constants\/docs-(methods|samples)\.generated\.ts$|\/docs-methods\//

const DOCS_TEXTS: RegExp[] = [
  /^packages\/app\/constants\/docs-pages(-[a-z-]+)?\.ts$/,
  /^packages\/app\/constants\/docs-guides(-[a-z]+)?\.ts$/,
  /^packages\/app\/constants\/docs-stacks\.generated\.ts$/,
  /^packages\/app\/constants\/docs-examples\.ts$/,
  DOCS_REFERENCE,
]

const BLOG_TEXTS: RegExp[] = [/^packages\/app\/constants\/blog-(post-(?!loaders)|posts\.ts)/]

const SITE_ROOT = join(REPO, 'apps/web/app/root.tsx')
const SITE_ENTRY = join(REPO, 'apps/web/app/entry.client.tsx')

const HEAVY_ON_EVERY_PAGE: RegExp[] = [
  /^packages\/app\/constants\/docs-(index|resources)\.generated\.ts$/,
  /^packages\/app\/constants\/site-templates\.generated\.ts$/,
  /^packages\/app\/constants\/site-changelog(-(?!npm|sets)[a-z]+)?\.ts$/,
  /^packages\/app\/constants\/dashboard(-lists|-settings)?\.tsx$/,
  /^packages\/app\/lib\/site-share\.ts$/,
  /^packages\/app\/constants\/dashboard-automation-starters\.ts$/,
  /^packages\/ui\/constants\/brands-(all|rest)\.ts$/,
  /\/node_modules\/(zod|sonner|date-fns|better-auth)\//,
  /\/node_modules\/@trpc\//,
]

const DRAWN_LATE: RegExp[] = [
  /^packages\/app\/components\/site\/site-(error|not-found|state)\.tsx$/,
  /^packages\/ui\/constants\/brands-(senders|stack)\.ts$/,
]

const HEAVY_ON_A_SITE_PAGE: RegExp[] = HEAVY_ON_EVERY_PAGE.filter(
  (pattern) => !pattern.source.includes('docs-(index'),
)

const SITE_ONLY: RegExp[] = [
  /^packages\/app\/constants\/docs-pages-/,
  /^packages\/app\/constants\/docs-guides/,
  /^packages\/app\/constants\/docs-stacks\.generated\.ts$/,
  /^packages\/app\/constants\/docs-nav\.ts$/,
  DOCS_REFERENCE,
  /^packages\/app\/constants\/site-templates\.generated\.ts$/,
  /^packages\/app\/constants\/design-system-pages\.ts$/,
  /^packages\/app\/constants\/blog-/,
  /^packages\/app\/lib\/site-share\.ts$/,
  /^packages\/app\/lib\/site-meta\.ts$/,
  /^packages\/app\/components\/docs\//,
  /^packages\/app\/components\/blog\//,
  /^packages\/app\/components\/design-system\//,
]

const OPENED_LATER_IN_THE_APP: RegExp[] = [
  /^packages\/app\/components\/dashboard\/dashboard-(ask|welcome|plan-gate|two-factor-gate)\.tsx$/,
  /^packages\/app\/components\/dashboard\/dashboard-workspace-(arriving|create-dialog)\.tsx$/,
  /^packages\/app\/components\/dashboard\/dashboard-automation-design-dialog\.tsx$/,
  /^packages\/app\/components\/dashboard\/dashboard-(composer|mail-(editor|tool|toolbar|link))\b/,
  /^packages\/app\/components\/homepage\/homepage-hero-card\.tsx$/,
  /^packages\/app\/constants\/docs-(index|resources)\.generated\.ts$/,
  /^packages\/app\/constants\/site-templates\.generated\.ts$/,
  /^packages\/ui\/constants\/brands-(all|rest)\.ts$/,
  /^packages\/ui\/components\/image-crop-dialog\.tsx$/,
  /\/node_modules\/(zod|date-fns|@tiptap|prosemirror-[a-z]+)\//,
]

const HEAVY_IN_THE_FRAME: RegExp[] = [
  ...OPENED_LATER_IN_THE_APP,
  /^packages\/app\/components\/dashboard\/dashboard-(settings|design|automation|template|broadcast)-/,
  /^packages\/app\/constants\/dashboard-(settings|automation-editor|images)\.tsx$/,
  /^packages\/app\/constants\/docs-facts\.generated\.ts$/,
  /\/node_modules\/(better-auth|@better-fetch|@xyflow)\//,
]

const loadedFirst = async (entry: string): Promise<string[]> => {
  const run = Bun.spawn([process.execPath, BUILD_SCRIPT, entry], { stdout: 'pipe', stderr: 'pipe' })
  const [out, err, exit] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
    run.exited,
  ])
  if (exit !== 0) throw new Error(`the build of ${relative(REPO, entry)} failed: ${err.slice(-2000)}`)
  const files = JSON.parse(out.trim().split('\n').at(-1) ?? '[]') as string[]
  return files.map((path) => relative(REPO, path))
}

const matching = (files: string[], patterns: RegExp[]): string[] =>
  files.filter((file) => patterns.some((pattern) => pattern.test(file)))

const siteOnlyIn = (files: string[]): string[] => matching(files, SITE_ONLY)

describe('what the app loads before anything is opened', () => {
  test(
    'the root of the app, its error page and its frame, reach no docs, share pictures, templates, blog or catalog',
    async () => {
      const files = await loadedFirst(APP_ROOT)
      expect(files.length).toBeGreaterThan(100)
      expect(siteOnlyIn(files)).toEqual([])
      expect(matching(files, HEAVY_IN_THE_FRAME)).toEqual([])
    },
    BUILD_TIMEOUT_MS,
  )

  test(
    'the dashboard layout, which every dashboard page loads, keeps the docs panel for when it opens',
    async () => {
      const files = await loadedFirst(DASHBOARD_LAYOUT)
      expect(files.length).toBeGreaterThan(100)
      expect(siteOnlyIn(files)).toEqual([])
      expect(matching(files, HEAVY_IN_THE_FRAME)).toEqual([])
    },
    BUILD_TIMEOUT_MS,
  )
})

describe('what a page of the app leaves for when it is opened', () => {
  const pages = readdirSync(APP_PAGES).map((file) => file.replace('.tsx', ''))

  for (const page of pages) {
    test(
      `${page} loads no gate, no assistant, no email editor of a step, no index of the docs and no validator`,
      async () => {
        const files = await loadedFirst(join(APP_PAGES, `${page}.tsx`))
        expect(matching(files, OPENED_LATER_IN_THE_APP)).toEqual([])
        const signsIn = matching(files, [/\/node_modules\/better-auth\//]).length > 0
        expect(signsIn && !ACCOUNT_PAGES.has(page)).toBe(false)
      },
      BUILD_TIMEOUT_MS,
    )
  }

  test(
    'settings loads the screen of a tab with the tab',
    async () => {
      const files = await loadedFirst(join(APP_PAGES, 'settings.tsx'))
      expect(files.length).toBeGreaterThan(100)
      expect(matching(files, [/\/dashboard-settings-(?!page\.|frame\.)[a-z-]+\.tsx$/])).toEqual([])
    },
    BUILD_TIMEOUT_MS,
  )
})

describe('what every page of the site loads before it can be used', () => {
  for (const entry of [SITE_ROOT, SITE_ENTRY]) {
    test(
      `${relative(REPO, entry)} carries no index of the docs, no changelog, no template, no screen of the dashboard and no validator`,
      async () => {
        const files = await loadedFirst(entry)
        expect(files.length).toBeGreaterThan(50)
        expect(matching(files, [...HEAVY_ON_EVERY_PAGE, ...DRAWN_LATE])).toEqual([])
      },
      BUILD_TIMEOUT_MS,
    )
  }

  for (const page of ['site.tsx', 'pricing.tsx', 'docs/topic.tsx', 'blog/post.tsx']) {
    test(
      `${page} carries no changelog, no template and no screen of the dashboard`,
      async () => {
        const files = await loadedFirst(join(SITE_ROUTES, page))
        expect(files.length).toBeGreaterThan(100)
        expect(matching(files, HEAVY_ON_A_SITE_PAGE)).toEqual([])
      },
      BUILD_TIMEOUT_MS,
    )
  }
})

describe('what a page of the site loads before it can be used', () => {
  test(
    'the pages of the docs hold each of the texts the other pages leave out',
    async () => {
      const files = await loadedFirst(DOCS_PAGES)
      expect(DOCS_TEXTS.filter((pattern) => matching(files, [pattern]).length === 0)).toEqual([])
    },
    BUILD_TIMEOUT_MS,
  )

  test(
    `${DOCS_TOPIC} waits for the address before it loads a text of the docs`,
    async () => {
      const files = await loadedFirst(join(SITE_ROUTES, DOCS_TOPIC))
      expect(files.length).toBeGreaterThan(100)
      expect(matching(files, DOCS_TEXTS)).toEqual([])
    },
    BUILD_TIMEOUT_MS,
  )

  for (const page of DOCS_REFERENCE_ROUTES) {
    test(
      `${page} waits for the address before it loads a method of the reference`,
      async () => {
        const files = await loadedFirst(join(SITE_ROUTES, page))
        expect(files.length).toBeGreaterThan(100)
        expect(matching(files, DOCS_TEXTS)).toEqual([])
      },
      BUILD_TIMEOUT_MS,
    )
  }

  for (const guide of DOCS_GUIDES) {
    test(
      `${relative(REPO, guide)} does not bring the reference of every method with it`,
      async () => {
        const files = await loadedFirst(guide)
        expect(matching(files, [DOCS_METHODS])).toEqual([])
      },
      BUILD_TIMEOUT_MS,
    )
  }

  for (const page of SITE_PAGES) {
    test(
      `${page} carries no text of the docs, the API reference or the blog`,
      async () => {
        const files = await loadedFirst(join(SITE_ROUTES, page))
        expect(files.length).toBeGreaterThan(100)
        expect(matching(files, [...DOCS_TEXTS, ...BLOG_TEXTS])).toEqual([])
      },
      BUILD_TIMEOUT_MS,
    )
  }

  for (const page of BLOG_PAGES) {
    test(
      `${page} carries no text of a post, of the docs or of the API reference`,
      async () => {
        const files = await loadedFirst(join(SITE_ROUTES, page))
        expect(files.length).toBeGreaterThan(100)
        expect(matching(files, [...DOCS_TEXTS, ...BLOG_TEXTS])).toEqual([])
      },
      BUILD_TIMEOUT_MS,
    )
  }
})
