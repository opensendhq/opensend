import {
  CLI_PAGE_CHECK_FLAG,
  CLI_PAGE_CLOSES_EARLY,
  CLI_PAGE_CLOSING_TAG,
  CLI_PAGE_GROUND,
  CLI_PAGE_ICON_START,
  CLI_PAGE_NO_TONES,
  CLI_PAGE_PIXELS_NAME,
  CLI_PAGE_STILL,
  CLI_PAGE_TONE,
  CLI_PAGE_TONES_NEEDED,
  cliPageColours,
  cliPageLogo,
  cliPageStale,
} from '@/constants/cli-page'
import {
  DASHBOARD_SYSTEM_DARK,
  DASHBOARD_SYSTEM_LIGHT,
} from '@repo/api/constants/dashboard-system-mail'
import {
  PRODUCT_LOGO_LETTERS_PATH,
  PRODUCT_LOGO_VIEWBOX,
  PRODUCT_MARK_COLOR,
  PRODUCT_MARK_PATH,
  PRODUCT_MARK_VIEWBOX,
} from '@repo/ui/constants/product-logo'
import {
  APP_LOGO_NAME_PATH,
  APP_LOGO_VIEWBOX,
  APP_MARK_COLOR,
  APP_MARK_PATH,
} from '@repo/api/constants/app-logo'
import { BLOG_COVERS_ENCODING, brandMarkSvg } from '@/constants/scripts'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { pageScript } from '@/vite.config'
import { join, normalize } from 'node:path'

const from = (path: string): string => join(process.cwd(), path)
const file = from(SYSTEM_PATHS.CLI_PAGE_FILE)

const tones = [
  ...readFileSync(from(SYSTEM_PATHS.DESIGN_STYLES_SOURCE), 'utf8').matchAll(CLI_PAGE_TONE),
].flatMap(([, tone]) => tone ?? [])
const [light = '', dark = ''] = tones
if (tones.length !== CLI_PAGE_TONES_NEEDED) throw new Error(CLI_PAGE_NO_TONES)

const { script } = await pageScript(from(SYSTEM_PATHS.PIXEL_START_SOURCE), CLI_PAGE_PIXELS_NAME)
if (script.includes(CLI_PAGE_CLOSING_TAG)) throw new Error(CLI_PAGE_CLOSES_EARLY)

const icon = brandMarkSvg(PRODUCT_MARK_VIEWBOX, PRODUCT_MARK_PATH, PRODUCT_MARK_COLOR)

const parts = {
  CLI_PAGE_LIGHT: cliPageColours(DASHBOARD_SYSTEM_LIGHT, light),
  CLI_PAGE_DARK: cliPageColours(DASHBOARD_SYSTEM_DARK, dark),
  CLI_PAGE_ICON: `${CLI_PAGE_ICON_START}${encodeURIComponent(icon)}`,
  CLI_PAGE_LOGO: cliPageLogo(PRODUCT_LOGO_VIEWBOX, PRODUCT_MARK_PATH, PRODUCT_LOGO_LETTERS_PATH),
  CLI_PAGE_MAKER_COLOUR: APP_MARK_COLOR,
  CLI_PAGE_MAKER_LOGO: cliPageLogo(APP_LOGO_VIEWBOX, APP_MARK_PATH, APP_LOGO_NAME_PATH),
  CLI_PAGE_GROUND,
  CLI_PAGE_PIXELS: `${CLI_PAGE_STILL}${script}`,
  CLI_PAGE_FONT: readFileSync(from(SYSTEM_PATHS.GEIST_FONT_SOURCE)).toString(BLOG_COVERS_ENCODING),
}

const next = Object.entries(parts)
  .map(([name, value]) => `export const ${name}: string = ${JSON.stringify(value)}\n`)
  .join('\n')

const current = existsSync(file) ? readFileSync(file, 'utf8') : ''

if (!process.argv.includes(CLI_PAGE_CHECK_FLAG)) {
  if (current !== next) writeFileSync(file, next)
  console.log(`cli page: ${normalize(file)} (${next.length} characters)`)
} else if (current !== next) {
  console.error(cliPageStale(normalize(file)))
  process.exitCode = 1
}
