import { describe, expect, test } from 'bun:test'
import { join, relative, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const APP_ROOT = join(REPO, 'apps/dashboard/app/root.tsx')
const DASHBOARD_LAYOUT = join(REPO, 'packages/app/app/dashboard/layout.tsx')
const BUILD_SCRIPT = join(import.meta.dir, 'web-separation.build.ts')
const BUILD_TIMEOUT_MS = 120_000
const SITE_ROUTES = join(REPO, 'apps/web/app')
const SITE_PAGES = ['home.tsx', 'site.tsx', 'pricing.tsx']
const BLOG_PAGES = ['blog/index.tsx', 'blog/post.tsx']
const DOCS_GUIDE = 'docs/topic.tsx'

const DOCS_TEXTS: RegExp[] = [
  /^packages\/app\/constants\/docs-pages(-[a-z]+)?\.ts$/,
  /^packages\/app\/constants\/docs-examples\.ts$/,
  /^packages\/app\/constants\/docs-methods\.generated\.ts$/,
]

const BLOG_TEXTS: RegExp[] = [/^packages\/app\/constants\/blog-post-/]

const SITE_ONLY: RegExp[] = [
  /^packages\/app\/constants\/docs-pages-/,
  /^packages\/app\/constants\/docs-nav\.ts$/,
  /^packages\/app\/constants\/docs-methods\.generated\.ts$/,
  /^packages\/app\/constants\/site-templates\.generated\.ts$/,
  /^packages\/app\/constants\/design-system-pages\.ts$/,
  /^packages\/app\/constants\/blog-/,
  /^packages\/app\/lib\/site-share\.ts$/,
  /^packages\/app\/lib\/site-meta\.ts$/,
  /^packages\/app\/components\/docs\//,
  /^packages\/app\/components\/blog\//,
  /^packages\/app\/components\/design-system\//,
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
    },
    BUILD_TIMEOUT_MS,
  )

  test(
    'the dashboard layout, which every dashboard page loads, keeps the docs panel for when it opens',
    async () => {
      const files = await loadedFirst(DASHBOARD_LAYOUT)
      expect(files.length).toBeGreaterThan(100)
      expect(siteOnlyIn(files)).toEqual([])
    },
    BUILD_TIMEOUT_MS,
  )
})

describe('what a page of the site loads before it can be used', () => {
  test(
    'a guide of the docs carries each of the texts the other pages leave out',
    async () => {
      const files = await loadedFirst(join(SITE_ROUTES, DOCS_GUIDE))
      expect(DOCS_TEXTS.filter((pattern) => matching(files, [pattern]).length === 0)).toEqual([])
    },
    BUILD_TIMEOUT_MS,
  )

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
      `${page} carries no text of the docs or the API reference`,
      async () => {
        const files = await loadedFirst(join(SITE_ROUTES, page))
        expect(matching(files, BLOG_TEXTS).length).toBeGreaterThan(0)
        expect(matching(files, DOCS_TEXTS)).toEqual([])
      },
      BUILD_TIMEOUT_MS,
    )
  }
})
