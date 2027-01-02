import {
  DASHBOARD_CODE_LETTER,
  DASHBOARD_INVITATION_LETTER,
  DASHBOARD_SYSTEM_DARK,
  DASHBOARD_SYSTEM_LETTER_SAMPLES,
  DASHBOARD_SYSTEM_LIGHT,
  DASHBOARD_SYSTEM_MAIL_PREVIEW_DIR,
} from '#api/constants/dashboard-system-mail'
import {
  systemBrandOf,
  systemLetterBody,
  systemLetterDesign,
  systemMailPreviews,
} from '#api/lib/dashboard/system-mail'
import type { DashboardSystemBrand } from '#api/types/interfaces/dashboard-system-mail'
import { designInput } from '#api/lib/dashboard/design-schemas'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { APP_PATHS } from '#api/constants/app-paths'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, test } from 'bun:test'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

const here = dirname(fileURLToPath(import.meta.url))
const folder = resolve(here, DASHBOARD_SYSTEM_MAIL_PREVIEW_DIR)

const HOME = 'https://opensend.test'
const BRAND: DashboardSystemBrand = {
  name: PRODUCT_NAME,
  home: HOME,
  logo: `${HOME}${APP_PATHS.BRAND_LOGO}`,
  logoDark: `${HOME}${APP_PATHS.BRAND_LOGO_DARK}`,
  font: `${HOME}${APP_PATHS.BRAND_FONT}`,
  mono: `${HOME}${APP_PATHS.BRAND_FONT_MONO}`,
  dots: `${HOME}${APP_PATHS.BRAND_DOTS}`,
  dotsDark: `${HOME}${APP_PATHS.BRAND_DOTS_DARK}`,
}
const BARE: DashboardSystemBrand = {
  name: PRODUCT_NAME,
  home: null,
  logo: null,
  logoDark: null,
  font: null,
  mono: null,
  dots: null,
  dotsDark: null,
}

describe("the product's own mail", () => {
  test('every letter is a design the product itself would take', () => {
    for (const { letter } of DASHBOARD_SYSTEM_LETTER_SAMPLES) {
      for (const brand of [BRAND, BARE]) {
        const checked = designInput.safeParse(systemLetterDesign(letter, brand))
        expect(checked.success ? [] : checked.error.issues).toEqual([])
      }
    }
  })

  test('carries the logo, the name, the typeface and both themes', async () => {
    const body = await systemLetterBody(DASHBOARD_CODE_LETTER, BRAND, { code: '481516' })
    expect(body.subject).toBe(`481516 is your ${PRODUCT_NAME} sign-in code`)
    expect(body.html).toContain(`src="${BRAND.logo}"`)
    expect(body.html).toContain(`alt="${PRODUCT_NAME}"`)
    expect(body.html).toContain(`src="${BRAND.dots}"`)
    expect(body.html).toContain(`content:url("${BRAND.logoDark}")`)
    expect(body.html).toContain(`content:url("${BRAND.dotsDark}")`)
    expect(body.html).toContain('@font-face')
    expect(body.html).toContain(`${BRAND.font}`)
    expect(body.html).toContain(`${BRAND.mono}`)
    expect(body.html).toContain('name="color-scheme"')
    expect(body.html).toContain('prefers-color-scheme: dark')
    expect(body.html.toLowerCase()).toContain(DASHBOARD_SYSTEM_LIGHT.edge)
    expect(body.html.toLowerCase()).toContain(DASHBOARD_SYSTEM_DARK.card)
    expect(body.html).toContain('481516')
    expect(body.html).not.toContain('{{')
    expect(body.text).toContain('481516')
    expect(body.text).toContain('opensend.test')
    expect(body.text).not.toContain('<')
  })

  test('still reads right where the web app has no address', async () => {
    const body = await systemLetterBody(DASHBOARD_CODE_LETTER, BARE, { code: '204060' })
    expect(body.html).not.toContain('<img')
    expect(body.html).not.toContain('@font-face')
    expect(body.html).toContain(PRODUCT_NAME)
    expect(body.html).toContain('204060')
    expect(systemBrandOf(dashboardPorts())).toEqual(BARE)
    expect(systemBrandOf({ ...dashboardPorts(), appUrl: HOME })).toEqual(BRAND)
  })

  test('writes what a person typed as text, never as markup or as a script address', async () => {
    const body = await systemLetterBody(DASHBOARD_INVITATION_LETTER, BRAND, {
      workspace: 'Acme <b>& sons</b>',
      inviter: 'Ada "the first" Lovelace',
      link: `${HOME}${APP_PATHS.DASHBOARD_INVITATION}?next=%2Fdashboard`,
    })
    expect(body.subject).toBe('You were invited to Acme <b>& sons</b>')
    expect(body.html).toContain('Acme &lt;b&gt;&amp; sons&lt;/b&gt;')
    expect(body.html).not.toContain('<b>& sons</b>')
    expect(body.html).toContain(`href="${HOME}${APP_PATHS.DASHBOARD_INVITATION}?next=%2Fdashboard"`)
    expect(body.text).toContain(
      `See the invitation: ${HOME}${APP_PATHS.DASHBOARD_INVITATION}?next=%2Fdashboard`,
    )

    const unsafe = await systemLetterBody(DASHBOARD_INVITATION_LETTER, BRAND, {
      workspace: 'Acme',
      inviter: 'Ada',
      link: 'javascript:alert(1)',
    })
    expect(unsafe.html).not.toContain('href="javascript:')
  })

  test('the previews the design system shows are what the letters make now (run bun run mail:previews)', async () => {
    const previews = await systemMailPreviews()
    expect(previews.map((preview) => preview.id)).toEqual(
      DASHBOARD_SYSTEM_LETTER_SAMPLES.map((sample) => sample.letter.id),
    )
    for (const preview of previews) {
      expect(readFileSync(join(folder, preview.file), 'utf8')).toBe(preview.html)
    }
  })
})
