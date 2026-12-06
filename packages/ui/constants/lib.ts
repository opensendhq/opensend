import type { PageSize } from '#ui/types/types/lib'
import type {
  HexColor,
  RangeKey,
  ChartInkRgb,
  ChartInkSurface,
  PageSizeOptions,
} from '#ui/types/types/lib'
import type { AreaVariant } from '#ui/types/types/dither-kit'
import { AREA_VARIANTS } from '#ui/constants/dither-kit'
import { m } from '@repo/messages/paraglide/messages'
import type {
  ChartInkSurfaces,
  GlassSources,
  GlassTrackKinds,
  RangeKeys,
} from '#ui/types/interfaces/lib'

export const ACTIVE_WORKSPACE_HINT_KEY: string = 'app:active-workspace'

export const CHART_INK_SURFACES: ChartInkSurfaces = {
  LIGHT: 'light',
  DARK: 'dark',
}

export const FALLBACK_ACCENT: HexColor = '#18181b'

export const FALLBACK_RGB: ChartInkRgb = [0x18, 0x18, 0x1b]

export const CATEGORICAL_SLOTS: number = 6

export const ORDERED_STEPS: number = 4

export const CHROMA_MIN: number = 0.05

export const HUE_STEP: number = 40

export const WINDOW: Readonly<Record<ChartInkSurface, readonly [number, number]>> = {
  light: [0.22, 0.6],
  dark: [0.55, 0.92],
}

export const ORDERED_RANGE: Readonly<Record<ChartInkSurface, readonly [number, number]>> = {
  light: [0.72, 0.285],
  dark: [0.9, 0.525],
}

export const LEVEL_ORDER: readonly number[] = [3, 0, 4, 1, 5, 2]

export const TEXTURES: readonly AreaVariant[] = [
  AREA_VARIANTS.SOLID,
  AREA_VARIANTS.HATCHED,
  AREA_VARIANTS.DOTTED,
  AREA_VARIANTS.SOLID,
  AREA_VARIANTS.GRADIENT,
  AREA_VARIANTS.HATCHED,
]

export const OTHER_HEX: HexColor = '#898781'

export const OTHER_VARIANT: AreaVariant = AREA_VARIANTS.GRADIENT

export const IN_GAMUT: number = 1e-4

export const TAB_TRACK_SELECTOR: string = '[role="tablist"],[data-glass-track]'

export const GLASS_TRACK_KINDS: GlassTrackKinds = {
  HOVER: 'hover',
  HIGHLIGHT: 'highlight',
}

export const GLASS_SOURCES: GlassSources = {
  POINTER: 'pointer',
  FOCUS: 'focus',
}

export const GLASS_TRACK_ATTRIBUTE: string = 'data-glass-track'

export const GLASS_ARMED_ATTRIBUTE: string = 'data-glass-armed'

export const GLASS_HIGHLIGHTED_ATTRIBUTE: string = 'data-highlighted'

export const GLASS_TRACK_SELECTOR: string = '[data-glass-track]'

export const GLASS_ITEM_SELECTOR: string = '[data-glass-item]'

export const GLASS_HIGHLIGHTED_SELECTOR: string = '[data-glass-item][data-highlighted]'

export const GLASS_OPEN_SELECTOR: string = '[data-glass-item][data-state="open"]'

export const GLASS_SKIP_SELECTOR: string = '[data-state="active"]'

export const GLASS_DISABLED_SELECTOR: string = '[data-disabled],[disabled],[aria-disabled="true"]'

export const GLASS_FOCUS_VISIBLE_SELECTOR: string = ':focus-visible'

export const GLASS_PSEUDO: string = '::before'

export const GLASS_X_PROPERTY: string = '--glass-x'

export const GLASS_Y_PROPERTY: string = '--glass-y'

export const GLASS_W_PROPERTY: string = '--glass-w'

export const GLASS_H_PROPERTY: string = '--glass-h'

export const GLASS_RADIUS_PROPERTY: string = '--glass-radius'

export const GLASS_ON_PROPERTY: string = '--glass-on'

export const GLASS_SHOWN: string = '1'

export const GLASS_DIMMED: string = '0.45'

export const GLASS_HIDDEN: string = '0'

export const GLASS_COLLAPSED: string = '0px'

export const GLASS_VISIBLE_OPACITY: number = 0.05

export const GLASS_SCALE_SNAP: number = 0.01

export const GLASS_TRACK_LEAVE_GRACE_MS: number = 80

export const GLASS_OBSERVED_ATTRIBUTES: string[] = [
  'data-highlighted',
  'data-state',
  'data-disabled',
  'aria-disabled',
  'disabled',
]

export const GLASS_MUTATION_OPTIONS: MutationObserverInit = {
  subtree: true,
  childList: true,
  attributes: true,
  attributeFilter: GLASS_OBSERVED_ATTRIBUTES,
}

export const MINUTE_MS: number = 60 * 1000

export const HOUR_MS: number = 60 * MINUTE_MS

export const DAY_MS: number = 24 * HOUR_MS

export const RANGE_PHRASES = (): Record<RangeKey, string> => ({
  '1h': m['app.lib.rangePhraseHour'](),
  '24h': m['app.lib.rangePhrase24Hours'](),
  '7d': m['app.lib.rangePhrase7Days'](),
  '30d': m['app.lib.rangePhrase30Days'](),
  '90d': m['app.lib.rangePhrase90Days'](),
  '1y': m['app.lib.rangePhraseYear'](),
  all: m['app.lib.rangePhraseAllTime'](),
})

export const RANGE_KEYS: RangeKeys = {
  H1: '1h',
  H24: '24h',
  D7: '7d',
  D30: '30d',
  D90: '90d',
  Y1: '1y',
  ALL: 'all',
}

export const PAGE_SIZES: PageSizeOptions = [25, 50, 75, 100]

export const DEFAULT_PAGE_SIZE: PageSize = 25

export const EMAIL: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const BYTE_UNITS: string[] = ['B', 'KB', 'MB', 'GB']

export const FIRST_PAGE: number = 1

export const RELATIVE_TIME_STEPS: readonly {
  unit: Intl.RelativeTimeFormatUnit
  seconds: number
}[] = [
  { unit: 'year', seconds: 31_536_000 },
  { unit: 'month', seconds: 2_592_000 },
  { unit: 'week', seconds: 604_800 },
  { unit: 'day', seconds: 86_400 },
  { unit: 'hour', seconds: 3_600 },
  { unit: 'minute', seconds: 60 },
  { unit: 'second', seconds: 1 },
]

export const CSS_LENGTH_PATTERN: RegExp = /^(-?(?:\d+(?:\.\d*)?|\.\d+))(px|pt|em|rem|%|vw|vh)?$/i

export const CSS_COLOUR_PATTERNS: RegExp[] = [
  /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
  /^rgba?\((?:\s*[\d.]+%?\s*,){2,3}\s*[\d.]+%?\s*\)$/i,
  /^[a-z]+$/i,
]

export const LENGTH_PRECISION: number = 100

export const NUDGE_STEP: number = 1

export const NUDGE_STEP_LARGE: number = 10

export const NUDGE_STEP_FINE: number = 0.1

export const CHUNK_RELOAD_STORAGE_KEY: string = 'app:chunk-reload-at'

export const CHUNK_RELOAD_WINDOW_MS: number = 60_000

export const VITE_PRELOAD_ERROR_EVENT: string = 'vite:preloadError'

export const TRAILING_SLASHES: RegExp = /\/+$/

export const PATH_SUFFIX_BOUNDARY: RegExp = /(?=[?#])/

export const WHITESPACE_RUN: RegExp = /\s+/

export const HEX_SIX_DIGITS: RegExp = /^[\da-f]{6}$/

export const CSS_COLOR_ARGUMENT_SEPARATOR: RegExp = /[\s,]+/

export const MAC_USER_AGENT: RegExp = /macintosh|mac os x/i

export const COOKIE_PAIR_SPLIT: RegExp = /=(.*)/s

export const SAVE_FILE_REVOKE_DELAY_MS: number = 40_000

export const CSV_MIME_TYPE: string = 'text/csv;charset=utf-8'

export const CSV_SEPARATOR: string = ','

export const CSV_ROW_BREAK: string = '\r\n'

export const CSV_LIST_SEPARATOR: string = '; '

export const CSV_BYTE_ORDER_MARK: string = '﻿'

export const CSV_NEEDS_QUOTES: RegExp = /[",\r\n]/

export const CSV_QUOTE: RegExp = /"/g

export const CSV_FORMULA_START: RegExp = /^[=+\-@\t\r]/

export const CSV_SEPARATORS: string[] = [',', ';', '\t']

export const CSV_QUOTE_MARK: string = '"'

export const CSV_LINE_FEED: string = '\n'

export const CSV_CARRIAGE_RETURN: string = '\r'
