import { describe, expect, test } from 'bun:test'
import { APP_PATHS } from '#api/constants/app-paths'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const APP = join(REPO, 'apps/design-system')
const PANE = "'design-system 7777':"
const NAME = /design[ -]system/i
const SOURCE = /\.(?:ts|tsx)$/
const SKIPPED = new Set(['node_modules', 'build', '.react-router', 'public', 'test'])
const CATALOG = /from '(?:@|@repo\/app)\/(?:components\/design-system\/|constants\/design-system-(?:pages|app-paths|inventory)|scripts\/generate-design-system)/
const CATALOG_FILE = /^packages\/app\/(?:components\/design-system\/|(?:constants|scripts)\/[a-z-]*design-system)/
const PUBLIC_TREES = ['apps/web', 'apps/dashboard', 'apps/admin', 'packages/app']
const PUBLIC_LISTS = [
  'apps/web/app/routes.ts',
  'apps/web/worker.ts',
  'apps/web/prerender-routes.json',
  'apps/dashboard/app/routes.ts',
  'packages/app/app/route-groups.ts',
  'packages/app/constants/app-routes.ts',
  'packages/app/constants/scripts.ts',
  'packages/app/constants/web-worker.ts',
]
const SITE_STYLES = ['apps/web/app/app.css', 'apps/dashboard/app/app.css', 'apps/admin/app/app.css']
const STYLES_OF_THE_CATALOG = 'packages/app/components/design-system'

const SHEET = /sheet/i
const SHEET_ADDRESS = /(?:cover|share)-sheet/i
const SHEET_PAGES = /(?:blog-cover-sheet-page|site-share-sheet-page)'/
const SITE_TREES = ['apps/web', 'apps/dashboard', 'apps/admin', 'packages/app/app']
const SHEET_ROUTES = ['DRAWING_SHEET_PATHS.BLOG_COVERS', 'DRAWING_SHEET_PATHS.SHARE_PICTURES']

const read = (path: string): string => readFileSync(join(REPO, path), 'utf8')

const sourcesIn = (folder: string): string[] =>
  readdirSync(join(REPO, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = `${folder}/${entry.name}`
    if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : sourcesIn(path)
    return SOURCE.test(entry.name) ? [path] : []
  })

const textsOf = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : Object.values(value ?? {}).flatMap(textsOf)

describe('the design system is for the people who build the product', () => {
  test('no address, route, list for search engines or Worker of the product names it', () => {
    expect(Object.values(APP_PATHS).filter((path) => NAME.test(path))).toEqual([])
    expect(PUBLIC_LISTS.filter((file) => NAME.test(read(file)))).toEqual([])
  })

  test('the letters it shows are in no public folder', () => {
    expect(readdirSync(join(APP, 'letters')).length).toBeGreaterThan(10)
    expect(existsSync(join(REPO, 'apps/web/public/brand/mail'))).toBe(false)
  })

  test('no text a customer reads names it', () => {
    const texts = textsOf(JSON.parse(read('packages/messages/messages/en.json')))
    expect(texts.length).toBeGreaterThan(1000)
    expect(texts.filter((text) => NAME.test(text))).toEqual([])
  })

  test('the site, the dashboard and the admin load nothing of the catalog', () => {
    const files = PUBLIC_TREES.flatMap(sourcesIn).filter((file) => !CATALOG_FILE.test(file))
    expect(files.length).toBeGreaterThan(1000)
    expect(files.filter((file) => CATALOG.test(read(file)))).toEqual([])
    expect(SITE_STYLES.filter((file) => read(file).includes(STYLES_OF_THE_CATALOG))).toEqual([])
  })

  test('the sheets the pictures are drawn from are pages of its app and of nothing else', () => {
    expect(Object.values(APP_PATHS).filter((path) => SHEET.test(path))).toEqual([])
    expect(PUBLIC_LISTS.filter((file) => SHEET_ADDRESS.test(read(file)))).toEqual([])
    const pages = SITE_TREES.flatMap(sourcesIn)
    expect(pages.length).toBeGreaterThan(100)
    expect(pages.filter((file) => SHEET_PAGES.test(read(file)))).toEqual([])
    const routes = readFileSync(join(APP, 'app/routes.ts'), 'utf8')
    expect(SHEET_ROUTES.filter((route) => !routes.includes(route))).toEqual([])
  })

  test('its app has nothing that builds or ships it', () => {
    const { scripts, private: kept } = JSON.parse(readFileSync(join(APP, 'package.json'), 'utf8'))
    expect(kept).toBe(true)
    expect(Object.keys(scripts).sort()).toEqual(['dev', 'inventory', 'typecheck'])
    expect(readdirSync(APP).filter((file) => /wrangler|worker/.test(file))).toEqual([])
    expect(existsSync(join(APP, 'public'))).toBe(false)
  })

  test('its root reports no visit and no click, and hands nobody over to the dashboard', () => {
    const root = read('packages/app/components/design-system/design-system-root-layout.tsx')
    const html = read('packages/app/components/dashboard/dashboard-root-html.tsx')
    expect(root).toContain('DASHBOARD_LOOK_PREPAINT')
    expect(/useVisitBeacon|useActivityTracker|DASHBOARD_PREPAINT/.test(`${root}${html}`)).toBe(false)
  })

  test('its app answers this computer alone, reads no value and starts only when asked', () => {
    const config = readFileSync(join(APP, 'vite.config.ts'), 'utf8')
    expect(config).toContain("host: '127.0.0.1'")
    expect(config).toContain("const noApi = 'https://api.example.com'")
    expect(read('scripts/dev-design-system.sh')).not.toContain('envless')
    const pane = read('mprocs.yaml').split(PANE)[1] ?? ''
    expect(pane).toContain('autostart: false')
  })
})
