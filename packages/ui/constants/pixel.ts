import type {
  PixelCornerCell,
  PixelLook,
  PixelModes,
  PixelPatterns,
} from '#ui/types/interfaces/pixel'
import type { PixelPattern } from '#ui/types/types/pixel'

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
}

export const PIXEL_MODES: PixelModes = {
  MOSAIC: 'mosaic',
  DITHER: 'dither',
}

export const PIXEL_LOOKS: Record<PixelPattern, PixelLook> = {
  [PIXEL_PATTERNS.HERO]: { mode: PIXEL_MODES.MOSAIC, spread: 0.6, ceiling: 7 },
  [PIXEL_PATTERNS.STRIP]: { mode: PIXEL_MODES.MOSAIC, spread: 1, ceiling: 7 },
  [PIXEL_PATTERNS.FRAME]: { mode: PIXEL_MODES.DITHER, spread: 0, ceiling: 7 },
  [PIXEL_PATTERNS.EDGE_LEFT]: { mode: PIXEL_MODES.DITHER, spread: 0, ceiling: 7 },
  [PIXEL_PATTERNS.EDGE_RIGHT]: { mode: PIXEL_MODES.DITHER, spread: 0, ceiling: 7 },
  [PIXEL_PATTERNS.RISE]: { mode: PIXEL_MODES.DITHER, spread: 0, ceiling: 7 },
  [PIXEL_PATTERNS.FALL]: { mode: PIXEL_MODES.DITHER, spread: 0, ceiling: 7 },
  [PIXEL_PATTERNS.SCATTER]: { mode: PIXEL_MODES.MOSAIC, spread: 1, ceiling: 4 },
  [PIXEL_PATTERNS.CLOUD]: { mode: PIXEL_MODES.MOSAIC, spread: 0.7, ceiling: 7 },
}

export const PIXEL_ALPHAS: number[] = [0.07, 0.14, 0.24, 0.38, 0.56, 0.78, 1]

export const PIXEL_BAYER: number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export const PIXEL_BAYER_STEPS: number = 16

export const PIXEL_CELL: number = 12

export const PIXEL_GAP: number = 2

export const PIXEL_SEED: number = 7

export const PIXEL_STAGE_CELL: number = 7

export const PIXEL_EDGE_CELL: number = 12

export const PIXEL_STRIP_CELL: number = 14

export const PIXEL_MAX_RATIO: number = 2

export const PIXEL_MIN_CELL_PX: number = 2

export const PIXEL_END_ANCHORED_X: PixelPattern[] = [PIXEL_PATTERNS.EDGE_LEFT]

export const PIXEL_END_ANCHORED_Y: PixelPattern[] = [PIXEL_PATTERNS.RISE]

export const PIXEL_FLOOR: number = 0.02

export const PIXEL_FRAME_DEPTH: number = 5

export const PIXEL_HERO_START: number = 0.36

export const PIXEL_HERO_NARROW_COLS: number = 48

export const PIXEL_HERO_NARROW_START: number = 0.5

export const PIXEL_HERO_POWER: number = 1.5

export const PIXEL_HERO_EDGE: number = 0.1

export const PIXEL_HERO_EDGE_AMOUNT: number = 0.22

export const PIXEL_HERO_CLOUD_COLS: number = 5

export const PIXEL_HERO_CLOUD_ROWS: number = 3

export const PIXEL_HERO_CLOUD_BASE: number = 0.62

export const PIXEL_HERO_CLOUD_GAIN: number = 0.76

export const PIXEL_STRIP_AMOUNT: number = 0.3

export const PIXEL_SCATTER_AMOUNT: number = 0.5

export const PIXEL_SCATTER_SHARE: number = 0.16

export const PIXEL_CLOUD_COLS: number = 4

export const PIXEL_CLOUD_ROWS: number = 3

export const PIXEL_CLOUD_CUT: number = 0.34

export const PIXEL_EDGE_POWER: number = 1.35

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

export const PIXEL_FIELD_CLASS: string = 'pointer-events-none block size-full'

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
