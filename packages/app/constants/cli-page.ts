import {
  PIXEL_EARLY_ATTRIBUTE,
  PIXEL_PATTERNS,
  PIXEL_SEED,
  PIXEL_STRIP_CELL,
} from '@repo/ui/constants/pixel'
import type { DashboardSystemShades } from '@repo/api/types/interfaces/dashboard-system-mail'
import { ANIMATIONS_ATTRIBUTE, ANIMATIONS_OFF } from '@repo/ui/constants/generals'
import { REDUCED_MOTION_QUERY } from '@repo/ui/constants/ui'

export const CLI_PAGE_CHECK_FLAG: string = '--check'

export const CLI_PAGE_COMMAND: string = 'bun run cli:page'

export const CLI_PAGE_PIXELS_NAME: string = 'pixelStart'

export const CLI_PAGE_ICON_START: string = 'data:image/svg+xml,'

export const CLI_PAGE_TONE: RegExp = /\[data-tone='blue'\] \{\s*--tone-solid: (#[0-9a-f]{6})/g

export const CLI_PAGE_TONES_NEEDED: number = 2

export const CLI_PAGE_NO_TONES: string =
  'the blue tone of the light and the dark theme was not found in the style sheet'

export const CLI_PAGE_CLOSING_TAG: string = '</script'

export const CLI_PAGE_CLOSES_EARLY: string =
  'the script of the pattern holds a closing tag, which would end it in the page'

export const CLI_PAGE_GROUND: string = `<canvas aria-hidden="true" ${PIXEL_EARLY_ATTRIBUTE}='${JSON.stringify(
  { pattern: PIXEL_PATTERNS.CLOUD, cell: PIXEL_STRIP_CELL, seed: PIXEL_SEED },
)}'></canvas>`

export const CLI_PAGE_STILL: string = `if(matchMedia("${REDUCED_MOTION_QUERY}").matches)document.documentElement.setAttribute("${ANIMATIONS_ATTRIBUTE}","${ANIMATIONS_OFF}");`

export const cliPageLogo = (viewBox: string, mark: string, letters: string): string =>
  `<svg viewBox="${viewBox}" aria-hidden="true"><path class="mark" d="${mark}"/><path d="${letters}"/></svg>`

export const cliPageColours = (shades: DashboardSystemShades, tone: string): string =>
  `--page:${shades.page};--card:${shades.card};--ink:${shades.ink};--muted:${shades.muted};--rule:${shades.rule};--tone:${tone}`

export const cliPageStale = (file: string): string =>
  `${file} is out of date: run ${CLI_PAGE_COMMAND} in apps/web`
