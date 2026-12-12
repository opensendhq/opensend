import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const APP_ROOT = join(REPO, 'apps/dashboard/app/root.tsx')
const DASHBOARD_LAYOUT = join(REPO, 'packages/app/app/dashboard/layout.tsx')
const STATIC_IMPORT = 'import-statement'
const BUILD_TIMEOUT_MS = 120_000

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
  const outdir = mkdtempSync(join(tmpdir(), 'web-separation-'))
  try {
    const result = await Bun.build({
      entrypoints: [entry],
      outdir,
      splitting: true,
      metafile: true,
      target: 'browser',
      throw: true,
      plugins: [
        {
          name: 'assets-outside',
          setup(build) {
            build.onResolve({ filter: /\.(css|wasm)(\?.*)?$|\?(url|raw|inline)$/ }, (args) => ({
              path: args.path,
              external: true,
            }))
          },
        },
      ],
    })
    const inputs = result.metafile?.inputs ?? {}
    const byPath = new Map(Object.entries(inputs).map(([key, input]) => [resolve(key), input]))
    const seen = new Set([entry])
    const queue = [entry]
    while (queue.length > 0) {
      const file = queue.shift() ?? ''
      for (const edge of byPath.get(file)?.imports ?? []) {
        const target = resolve(edge.path)
        if (edge.kind !== STATIC_IMPORT || edge.external || !byPath.has(target)) continue
        if (seen.has(target)) continue
        seen.add(target)
        queue.push(target)
      }
    }
    return [...seen].map((path) => relative(REPO, path))
  } finally {
    rmSync(outdir, { recursive: true, force: true })
  }
}

const siteOnlyIn = (files: string[]): string[] =>
  files.filter((file) => SITE_ONLY.some((pattern) => pattern.test(file)))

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
