import type {
  BloomConfig,
  BloomLevel,
  ChartType,
  DitherColor,
  Margins,
  PaletteSeed,
  TooltipVariant,
  Dimensions,
} from '#ui/types/types/dither-kit'
import type {
  ChartTypes,
  AreaVariants,
  StrokeVariants,
  SeriesKinds,
  BloomLevels,
  BloomBlends,
  DitherColors,
  StackTypes,
  TooltipVariants,
  ChartLayers,
  TextAnchors,
} from '#ui/types/interfaces/dither-kit'

export const CHART_TYPES: ChartTypes = {
  AREA: 'area',
  BAR: 'bar',
  PIE: 'pie',
  RADAR: 'radar',
}

export const AREA_VARIANTS: AreaVariants = {
  GRADIENT: 'gradient',
  DOTTED: 'dotted',
  HATCHED: 'hatched',
  SOLID: 'solid',
}

export const STROKE_VARIANTS: StrokeVariants = {
  SOLID: 'solid',
  DASHED: 'dashed',
}

export const SERIES_KINDS: SeriesKinds = {
  AREA: 'area',
  BAR: 'bar',
}

export const BLOOM_LEVELS: BloomLevels = {
  OFF: 'off',
  LOW: 'low',
  HIGH: 'high',
  AURA: 'aura',
}

export const BLOOM_BLENDS: BloomBlends = {
  PLUS_LIGHTER: 'plus-lighter',
  SCREEN: 'screen',
  LIGHTEN: 'lighten',
}

export const DITHER_COLORS: DitherColors = {
  GREEN: 'green',
  BLUE: 'blue',
  PURPLE: 'purple',
  PINK: 'pink',
  ORANGE: 'orange',
  RED: 'red',
  GREY: 'grey',
}

export const STACK_TYPES: StackTypes = {
  DEFAULT: 'default',
  STACKED: 'stacked',
  PERCENT: 'percent',
}

export const TOOLTIP_VARIANTS: TooltipVariants = {
  DEFAULT: 'default',
  FROSTED_GLASS: 'frosted-glass',
}

export const CHART_LAYERS: ChartLayers = {
  BACK: 'back',
  DOM: 'dom',
  SVG: 'svg',
}

export const STAGGER: number = 0.55

export const MARK_DIM: number = 0.5

export const DEFAULT_MARGINS: Margins = {
  top: 10,
  right: 0,
  bottom: 22,
  left: 36,
}

export const TEXT_ANCHORS: TextAnchors = {
  START: 'start',
  MIDDLE: 'middle',
  END: 'end',
}

export const ROOT_OF: Record<ChartType, string> = {
  area: '<AreaChart />',
  bar: '<BarChart />',
  pie: '<PieChart />',
  radar: '<RadarChart />',
}

export const BAYER: number[][] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16))

export const CELL: number = 2

export const MAX_COLS: number = 520

export const DITHER_PAINT_MAX_ROWS: number = 200

export const BORDER_ALPHA: number = 0.72

export const OFF_TIER: number = 0.4

export const MIN_MARK: number = 3

export const PRESET: Record<Exclude<BloomLevel, typeof BLOOM_LEVELS.OFF>, BloomConfig> = {
  low: { blur: 3, brightness: 1.35, opacity: 0.7, saturate: 1.4 },
  high: { blur: 5, brightness: 1.5, opacity: 0.78, saturate: 1.5 },
  aura: { blur: 15, brightness: 2.9, opacity: 0.1, saturate: 3 },
}

export const PALETTE: Record<DitherColor, PaletteSeed> = {
  green: { fill: [40, 210, 110], line: [150, 255, 180], star: [200, 255, 220] },
  blue: { fill: [53, 143, 243], line: [150, 200, 255], star: [205, 228, 255] },
  purple: {
    fill: [150, 110, 255],
    line: [200, 175, 255],
    star: [225, 210, 255],
  },
  pink: { fill: [240, 90, 190], line: [255, 170, 220], star: [255, 205, 235] },
  orange: {
    fill: [255, 150, 50],
    line: [255, 195, 130],
    star: [255, 220, 175],
  },
  red: { fill: [240, 70, 70], line: [255, 150, 140], star: [255, 195, 185] },
  grey: { fill: [92, 92, 100], line: [140, 140, 150], star: [165, 165, 175] },
}

export const RADIUS: number = 4

export const ROW_PADDING: number = 10

export const MIN_FRACTION: number = 0.02

export const MIN_COLS: number = MIN_MARK

export const MIN_DENSITY: number = 2 / 16

export const GROW_MS: number = 620

export const STAGGER_MS: number = 45

export const READOUT_INSET: number = 48

export const READOUT_TOP_MIN: number = 32

export const TOOLTIP_VARIANT: Record<TooltipVariant, string> = {
  default: 'bg-popover',
  'frosted-glass': 'bg-popover/70 backdrop-blur-sm',
}

export const CHAR_PX: number = 6

export const TICK_GAP_PX: number = 8

export const TICK_EDGE_SHARE: number = 1.5

export const CHART_ANIMATION_MS: number = 900

export const GRID_DEFAULT_DASH: string = '3 3'

export const HEX_HASH_PREFIX: RegExp = /^#/

export const PALETTE_HEX_DIGITS: RegExp = /^[\da-f]{6}$/i

export const RANKED_BARS_DEFAULT_BAR_HEIGHT: number = 16

export const AXIS_DEFAULT_TICK_MARGIN: number = 8

export const X_AXIS_DEFAULT_MAX_TICKS: number = 8

export const Y_AXIS_DEFAULT_TICK_COUNT: number = 4

export const EMPTY_DIMENSIONS: Dimensions = { width: 0, height: 0 }
