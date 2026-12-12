import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { APP_PATHS } from '#api/constants/app-paths'

const APP = join(import.meta.dir, '../../../packages/app')
const GROUPS_FILE = join(APP, 'constants/dashboard-settings-pages.tsx')
const ROWS_FILE = join(APP, 'lib/dashboard-settings-documents.ts')
const LEGAL_FILE = join(APP, 'constants/site-legal.ts')
const DAY_FILE = join(APP, 'lib/site-legal.ts')
const TABS_FILE = join(APP, 'constants/dashboard-settings-tabs.ts')
const RENDERED: string[] = JSON.parse(
  readFileSync(join(import.meta.dir, '../../web/prerender-routes.json'), 'utf8'),
)
const SITE = 'https://example.com'

interface Row {
  path: string
  since: string | null
  href: string
  twin: string
  updated: string | null
}

interface Shown {
  rows: Row[]
  terms: { since: string; day: string }
  privacy: { since: string; day: string }
}

const printed = (code: string, env: Record<string, string>): string => {
  const run = Bun.spawnSync(['bun', '-e', code], {
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...env },
    cwd: APP,
  })
  const out = run.stdout.toString().trim()
  if (run.exitCode !== 0 || out === '') throw new Error(run.stderr.toString())
  return out
}

const shownWith = (env: Record<string, string>): Shown =>
  JSON.parse(
    printed(
      [
        `import { DASHBOARD_SETTINGS_DOCUMENT_GROUPS } from ${JSON.stringify(GROUPS_FILE)}`,
        `import { dashboardSettingsDocument } from ${JSON.stringify(ROWS_FILE)}`,
        `import { SITE_LEGAL_IN_FORCE, SITE_PRIVACY_IN_FORCE } from ${JSON.stringify(LEGAL_FILE)}`,
        `import { siteLegalDay } from ${JSON.stringify(DAY_FILE)}`,
        'const rows = DASHBOARD_SETTINGS_DOCUMENT_GROUPS.flatMap((group) => group.pages.map((page) => ({ path: page.path, since: page.since, ...dashboardSettingsDocument(page), icon: undefined })))',
        'console.log(JSON.stringify({ rows, terms: { since: SITE_LEGAL_IN_FORCE, day: siteLegalDay(SITE_LEGAL_IN_FORCE) }, privacy: { since: SITE_PRIVACY_IN_FORCE, day: siteLegalDay(SITE_PRIVACY_IN_FORCE) } }))',
      ].join('\n'),
      env,
    ),
  )

const rowAt = (shown: Shown, path: string): Row | undefined =>
  shown.rows.find((row) => row.path === path)

describe('the documents of the settings', () => {
  test('are the pages the site publishes, each one a page the build renders with its Markdown twin', () => {
    const { rows } = shownWith({})
    expect(rows.map((row) => row.path).sort()).toEqual(
      [APP_PATHS.TERMS, APP_PATHS.PRIVACY, APP_PATHS.SECURITY].sort(),
    )
    for (const row of rows) expect(RENDERED).toContain(row.path)
  })

  test('open the page and its twin on the site, which the app names by its address', () => {
    for (const row of shownWith({}).rows) {
      expect(row.href).toBe(row.path)
      expect(row.twin).toBe(`${row.path}.md`)
    }
    for (const row of shownWith({ VITE_PUBLIC_SURFACE: 'dashboard', VITE_PUBLIC_SITE_URL: SITE }).rows) {
      expect(row.href).toBe(`${SITE}${row.path}`)
      expect(row.twin).toBe(`${SITE}${row.path}.md`)
    }
  })

  test('show the day a page came into force from the page\'s own date, and none for a page without one', () => {
    const shown = shownWith({})
    expect(rowAt(shown, APP_PATHS.TERMS)?.since).toBe(shown.terms.since)
    expect(rowAt(shown, APP_PATHS.TERMS)?.updated).toContain(shown.terms.day)
    expect(rowAt(shown, APP_PATHS.PRIVACY)?.since).toBe(shown.privacy.since)
    expect(rowAt(shown, APP_PATHS.PRIVACY)?.updated).toContain(shown.privacy.day)
    expect(rowAt(shown, APP_PATHS.SECURITY)?.updated).toBeNull()
  })

  test('are not offered on a server of one\'s own, which the hosted service\'s pages do not cover', () => {
    const tabs: { cloud: string[]; own: string[] } = JSON.parse(
      printed(
        `import { dashboardSettingsTabs } from ${JSON.stringify(TABS_FILE)}; console.log(JSON.stringify({ cloud: dashboardSettingsTabs(false).map((tab) => tab.id), own: dashboardSettingsTabs(true).map((tab) => tab.id) }))`,
        {},
      ),
    )
    expect(tabs.cloud).toContain('documents')
    expect(tabs.own).not.toContain('documents')
    expect(tabs.own).not.toContain('billing')
    expect(tabs.own).toContain('server')
  })
})
