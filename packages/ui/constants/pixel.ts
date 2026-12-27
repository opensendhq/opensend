import type {
  PixelCornerCell,
  PixelLook,
  PixelModes,
  PixelPatterns,
} from '#ui/types/interfaces/pixel'
import type { PixelPattern } from '#ui/types/types/pixel'
import type { UseInViewOptions } from 'motion/react'

export const PIXEL_PATTERNS: PixelPatterns = {
  HERO: 'hero',
  STRIP: 'strip',
  FRAME: 'frame',
  EDGE_LEFT: 'edge-left',
  EDGE_RIGHT: 'edge-right',
  RISE: 'rise',
  FALL: 'fall',
  SCATTER: 'scatter',
  CLOUD: 'cloud',
  PROGRESS: 'progress',
}

export const PIXEL_MODES: PixelModes = {
  MOSAIC: 'mosaic',
  DITHER: 'dither',
  STEPPED: 'stepped',
}

export const PIXEL_GAP: number = 2

export const PIXEL_FINE_GAP: number = 1

export const PIXEL_ALPHAS: number[] = [0.07, 0.14, 0.24, 0.38, 0.56, 0.78, 1]

export const PIXEL_STEP_ALPHAS: number[] = [0.07, 0.15, 0.28, 0.46, 0.7, 1, 1]

export const PIXEL_MOSAIC_LOOK: PixelLook = {
  mode: PIXEL_MODES.MOSAIC,
  spread: 1,
  ceiling: 7,
  gap: PIXEL_GAP,
  alphas: PIXEL_ALPHAS,
  deep: false,
}

export const PIXEL_DITHER_LOOK: PixelLook = {
  mode: PIXEL_MODES.DITHER,
  spread: 0,
  ceiling: 7,
  gap: PIXEL_GAP,
  alphas: PIXEL_ALPHAS,
  deep: false,
}

export const PIXEL_STEPPED_LOOK: PixelLook = {
  mode: PIXEL_MODES.STEPPED,
  spread: 0,
  ceiling: 7,
  gap: PIXEL_FINE_GAP,
  alphas: PIXEL_STEP_ALPHAS,
  deep: true,
}

export const PIXEL_PROGRESS_LOOK: PixelLook = {
  mode: PIXEL_MODES.MOSAIC,
  spread: 0.5,
  ceiling: 7,
  gap: PIXEL_FINE_GAP,
  alphas: [0.14, 0.24, 0.38, 0.52, 0.7, 0.85, 1],
  deep: false,
}

export const PIXEL_LOOKS: Record<PixelPattern, PixelLook> = {
  [PIXEL_PATTERNS.HERO]: PIXEL_STEPPED_LOOK,
  [PIXEL_PATTERNS.STRIP]: PIXEL_MOSAIC_LOOK,
  [PIXEL_PATTERNS.FRAME]: PIXEL_DITHER_LOOK,
  [PIXEL_PATTERNS.EDGE_LEFT]: PIXEL_DITHER_LOOK,
  [PIXEL_PATTERNS.EDGE_RIGHT]: PIXEL_DITHER_LOOK,
  [PIXEL_PATTERNS.RISE]: PIXEL_DITHER_LOOK,
  [PIXEL_PATTERNS.FALL]: PIXEL_DITHER_LOOK,
  [PIXEL_PATTERNS.SCATTER]: { ...PIXEL_MOSAIC_LOOK, ceiling: 4 },
  [PIXEL_PATTERNS.CLOUD]: { ...PIXEL_MOSAIC_LOOK, spread: 0.7 },
  [PIXEL_PATTERNS.PROGRESS]: PIXEL_PROGRESS_LOOK,
}

export const PIXEL_BAYER: number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export const PIXEL_BAYER_STEPS: number = 16

export const PIXEL_CELL: number = 12

export const PIXEL_SEED: number = 7

export const PIXEL_STAGE_CELL: number = 7

export const PIXEL_EDGE_CELL: number = 12

export const PIXEL_STRIP_CELL: number = 14

export const PIXEL_PROGRESS_CELL: number = 4

export const PIXEL_PROGRESS_REACH: number = 120

export const PIXEL_PROGRESS_REACH_SHARE: number = 0.16

export const PIXEL_PROGRESS_FADE: number = 0.5

export const PIXEL_PROGRESS_SALT: number = 5477

export const PIXEL_MAX_RATIO: number = 3

export const PIXEL_MAX_AREA: number = 12_000_000

export const PIXEL_DEEP_PROPERTY: string = '--tone-deep'

export const PIXEL_GRAIN_SHARE: number = 0.3

export const PIXEL_GRAIN_SALT: number = 7331

export const PIXEL_DRIFT_TURNS: number = 8

export const PIXEL_DRIFT_SALT: number = 2203

export const PIXEL_MIN_CELL_PX: number = 2

export const PIXEL_SAME_SIZE_PX: number = 0.5

export const PIXEL_NEAR_SCREEN: UseInViewOptions = { once: true, margin: '400px 0px' }

export const PIXEL_END_ANCHORED_X: PixelPattern[] = [PIXEL_PATTERNS.EDGE_LEFT]

export const PIXEL_END_ANCHORED_Y: PixelPattern[] = [PIXEL_PATTERNS.RISE]

export const PIXEL_FLOOR: number = 0.02

export const PIXEL_FRAME_DEPTH: number = 5

export const PIXEL_STRIP_AMOUNT: number = 0.3

export const PIXEL_SCATTER_AMOUNT: number = 0.5

export const PIXEL_SCATTER_SHARE: number = 0.16

export const PIXEL_CLOUD_COLS: number = 4

export const PIXEL_CLOUD_ROWS: number = 3

export const PIXEL_CLOUD_CUT: number = 0.34

export const PIXEL_EDGE_POWER: number = 1.35

export const PIXEL_EDGE_REACH: number = 300

export const PIXEL_EDGE_CLOUD: number = 9

export const PIXEL_EDGE_SWING: number = 1.5

export const PIXEL_HASH_COL: number = 374761393

export const PIXEL_HASH_ROW: number = 668265263

export const PIXEL_HASH_SEED: number = 1442695041

export const PIXEL_HASH_MIX: number = 1274126177

export const PIXEL_HASH_RANGE: number = 4294967296

export const PIXEL_TWINKLE_MS: number = 110

export const PIXEL_TWINKLE_SHARE: number = 0.012

export const PIXEL_TWINKLE_SALT: number = 9173

export const PIXEL_INTRO_MS: number = 900

export const PIXEL_INTRO_SOFT: number = 0.22

export const PIXEL_INTRO_DENSITY: number = 0.72

export const PIXEL_INTRO_SALT: number = 4099

export const PIXEL_WAVE_MS: number = 1400

export const PIXEL_WAVE_EVERY_MS: number = 4200

export const PIXEL_WAVE_FIRST_MS: number = 250

export const PIXEL_WAVE_WIDTH: number = 0.14

export const PIXEL_WAVE_TILT: number = 0.3

export const PIXEL_WAVE_BOOST: number = 2

export const PIXEL_WAVE_REACH: number = 0.34

export const PIXEL_WAVE_IDLE: number = -1

export const PIXEL_FRAME_MS: number = 32

export const PIXEL_THEME_ATTRIBUTES: string[] = ['class', 'style', 'data-theme']

export const PIXEL_TONE_ATTRIBUTES: string[] = ['data-tone']

export const PIXEL_EARLY_ATTRIBUTE: string = 'data-pixels'

export const PIXEL_EARLY_SELECTOR: string = `canvas[${PIXEL_EARLY_ATTRIBUTE}]`

export const PIXEL_FIELD_CLASS: string =
  'pointer-events-none block size-full [image-rendering:pixelated]'

export const PIXEL_WINDOW_CLASS: string = 'absolute left-[calc(50%-50vw)] w-screen'

export const PIXEL_STRIP_CLASS: string = 'text-gray-a8 h-3.5'

export const PIXEL_STRIP_WIDE_CLASS: string = `text-gray-a8 bg-background -top-px bottom-0 border-y ${PIXEL_WINDOW_CLASS}`

export const PIXEL_PROGRESS_CLASS: string = `text-foreground pointer-events-none top-0 h-2 ${PIXEL_WINDOW_CLASS}`

export const PIXEL_PROGRESS_GROUND_CLASS: string = 'bg-background absolute inset-0 origin-left'

export const PIXEL_GROUND_CLASS: string =
  `text-tone-field bg-background pointer-events-none inset-y-0 -z-10 ${PIXEL_WINDOW_CLASS}`

export const PIXEL_CORNER_PITCH: number = 10

export const PIXEL_CORNER_CELL: number = 8

export const PIXEL_CORNER_TURN_MS: number = 140

export const PIXEL_CORNER_VIEW: string = '0 0 40 40'

export const PIXEL_CORNER_CELLS: PixelCornerCell[] = [
  { x: 0, y: 0, alpha: 1 },
  { x: 1, y: 0, alpha: 0.7 },
  { x: 2, y: 0, alpha: 0.42 },
  { x: 3, y: 0, alpha: 0.2 },
  { x: 0, y: 1, alpha: 0.7 },
  { x: 1, y: 1, alpha: 0.42 },
  { x: 2, y: 1, alpha: 0.2 },
  { x: 0, y: 2, alpha: 0.42 },
  { x: 1, y: 2, alpha: 0.2 },
  { x: 0, y: 3, alpha: 0.2 },
]

export const PIXEL_TALLY_PITCH: number = 10

export const PIXEL_TALLY_CELL: number = 8

export const PIXEL_TALLY_LINES: number = 2

export const PIXEL_TALLY_SHORT_LABEL: number = 6

export const PIXEL_TALLY_FRAME_CLASS: string = '@container [--tally:1]'

export const PIXEL_TALLY_SQUARES_CLASS: string =
  'block h-auto w-[calc(var(--tally-width)*var(--tally))] shrink-0 @xl:[--tally:1.5]'

export const PIXEL_TALLY_LONG: number = 20

export const PIXEL_TALLY_LONG_CLASS: string = '@max-[21rem]:[--tally:0.65]'

export const PIXEL_TALLY_ROW_CLASS: string = 'col-span-2 grid grid-cols-subgrid items-center'

export const PIXEL_TALLY_ROW_STACKED_CLASS: string =
  'grid gap-y-1.5 @xl:col-span-2 @xl:grid-cols-subgrid @xl:items-center'

export const PIXEL_TALLY_LIST_CLASS: string =
  'grid grid-cols-[fit-content(45%)_minmax(0,1fr)] gap-x-4 gap-y-2.5'

export const PIXEL_TALLY_LIST_STACKED_CLASS: string =
  'grid gap-x-5 gap-y-3.5 @xl:grid-cols-[fit-content(45%)_minmax(0,1fr)]'

export const PIXEL_TALLY_CODE_CLASS: string = 'font-mono text-[13px] break-words'

export const PIXEL_LOADER_CELLS: number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8]

export const PIXEL_GLYPH_ROWS: number = 7

export const PIXEL_GLYPH_COLUMNS: number = 5

export const PIXEL_GLYPH_SPACE: number = 2

export const PIXEL_GLYPH_PITCH: number = 10

export const PIXEL_GLYPH_CELL: number = 8

export const PIXEL_GLYPH_HEIGHT: number = PIXEL_GLYPH_ROWS * PIXEL_GLYPH_PITCH

export const PIXEL_GLYPH_BLINK_SPREAD_MS: number = 1900

export const PIXEL_GLYPH_ALPHAS: number[] = [1, 1, 0.78, 1, 0.56, 1, 0.78, 1]

export const PIXEL_GLYPH_LIVE_EVERY: number = 5

export const PIXEL_GLYPH_ON: string = '1'

export const PIXEL_GLYPH_WIDTHS: Record<string, number> = { '.': 1 }

export const PIXEL_GLYPHS: Record<string, string[]> = {
  '.': ['0', '0', '0', '0', '0', '0', '1'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
}
