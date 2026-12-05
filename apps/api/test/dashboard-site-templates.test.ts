import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DASHBOARD_SITE_TEMPLATES_FILE,
  DASHBOARD_SITE_TEMPLATES_PREVIEW_DIR,
  DASHBOARD_SITE_TEMPLATES_PREVIEW_SUFFIX,
  DASHBOARD_SITE_TEMPLATES_STILL_LINKS,
} from '#api/constants/dashboard-site-templates'
import { DASHBOARD_STARTER_STYLE_ORDER } from '#api/constants/dashboard-starter-kit'
import {
  siteTemplatePreviews,
  siteTemplates,
  siteTemplatesFile,
} from '#api/lib/dashboard/site-templates'
import { starterSpecs } from '#api/lib/dashboard/starters'

const here = dirname(fileURLToPath(import.meta.url))
const constants = resolve(here, '../../../packages/app/constants')
const folder = resolve(here, '../../dashboard/public', DASHBOARD_SITE_TEMPLATES_PREVIEW_DIR)

describe('the templates the public site shows', () => {
  test('the generated file is what the starters make now (run bun run site:templates)', async () => {
    const templates = await siteTemplates()
    expect(templates.items).toHaveLength((await starterSpecs()).length)
    expect(templates.looks).toEqual([...DASHBOARD_STARTER_STYLE_ORDER])
    expect(readFileSync(resolve(constants, DASHBOARD_SITE_TEMPLATES_FILE), 'utf8')).toBe(
      siteTemplatesFile(templates),
    )
  })

  test('every look of every template has its preview, drawn as the starters draw it now', async () => {
    const previews = await siteTemplatePreviews()
    expect(previews).toHaveLength((await starterSpecs()).length * DASHBOARD_STARTER_STYLE_ORDER.length)
    const stale = previews
      .map((preview) => ({
        file: join(folder, preview.id, `${preview.style}${DASHBOARD_SITE_TEMPLATES_PREVIEW_SUFFIX}`),
        html: preview.html,
      }))
      .filter(({ file, html }) => !existsSync(file) || readFileSync(file, 'utf8') !== html)
      .map(({ file }) => file)
    expect(stale).toEqual([])
  }, 120_000)

  test('a preview loads nothing from elsewhere and its links lead nowhere', async () => {
    for (const preview of await siteTemplatePreviews()) {
      const sources = [...preview.html.matchAll(/<(?:img|script|link|iframe)\b[^>]*\b(?:src|href)="([^"]*)"/g)].map(
        (match) => match[1] ?? '',
      )
      expect({ id: preview.id, style: preview.style, outside: sources.filter((source) => /^https?:/.test(source)) }).toEqual({
        id: preview.id,
        style: preview.style,
        outside: [],
      })
      expect(preview.html).toContain(DASHBOARD_SITE_TEMPLATES_STILL_LINKS)
      expect(preview.html).not.toContain('<script')
    }
  }, 120_000)
})
