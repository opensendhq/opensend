import type {
  AREA_VARIANTS,
  BLOOM_BLENDS,
  BLOOM_LEVELS,
  CHART_LAYERS,
  CHART_TYPES,
  DITHER_COLORS,
  SERIES_KINDS,
  STACK_TYPES,
  STROKE_VARIANTS,
  TOOLTIP_VARIANTS,
} from '#ui/constants/dither-kit'
import type { TextAnchors } from '#ui/types/interfaces/dither-kit'
import type { HexColor } from '#ui/types/types/lib'
import type { ComponentType, ReactNode, RefObject } from 'react'
import type { ScaleLinear } from 'd3-scale'
import type { useChartControllerInteraction } from '#ui/hooks/use-chart-controller-interaction'
import type { useChartControllerLayout } from '#ui/hooks/use-chart-controller-layout'
import type { useChartControllerScales } from '#ui/hooks/use-chart-controller-scales'
import type { useChartControllerCommon } from '#ui/hooks/use-chart-controller-common'

export type CartesianRow = object
export type SeriesProps = {
  dataKey: string
  variant?: AreaVariant
  strokeVariant?: StrokeVariant
  isClickable?: boolean
  children?: ReactNode
}

export type AreaProps = SeriesProps

export type Bars = { top: number[]; base: number[] }

export type BarProps = {
  dataKey: string
  variant?: AreaVariant
  strokeVariant?: StrokeVariant
  isClickable?: boolean
  children?: ReactNode
}

export type Star = { key: string; xi: number; depth: number; phase: number }

export type CartesianCanvasSurface = { top: number[]; floor: number[] }

export type LoopArgs = {
  canvas: HTMLCanvasElement
  bloomCanvas: HTMLCanvasElement | null
  cols: number
  rows: number
  state: RefObject<ChartContextValue>
  targets: RefObject<Record<string, CartesianCanvasSurface>>
  stars: RefObject<Star[]>
}

export type CartesianChartProps<TData extends CartesianRow> = {
  data: TData[]
  config: ChartConfig
  children: ReactNode
  stackType?: StackType
  margins?: Partial<Margins>
  className?: string
  animate?: boolean
  animationDuration?: number
  replayToken?: number
  interactive?: boolean
  markerIndex?: number | null
  hovered?: boolean
  bloom?: BloomInput
  bloomOnHover?: boolean
  onHoverChange?: (index: number | null) => void
  defaultSelectedDataKey?: string | null
  onSelectionChange?: (key: string | null) => void
}

export type ChartType = (typeof CHART_TYPES)[keyof typeof CHART_TYPES]

export type ChartConfig = Record<string, { label?: string; color: ColorInput }>

export type Margins = {
  top: number
  right: number
  bottom: number
  left: number
}

export type ChartRow = Record<string, unknown>

export type AreaVariant = (typeof AREA_VARIANTS)[keyof typeof AREA_VARIANTS]

export type StrokeVariant = (typeof STROKE_VARIANTS)[keyof typeof STROKE_VARIANTS]

export type SeriesKind = (typeof SERIES_KINDS)[keyof typeof SERIES_KINDS]

export type SeriesSpec = {
  dataKey: string
  kind: SeriesKind
  variant: AreaVariant
  strokeVariant: StrokeVariant
}

export type ChartContextValue = {
  chartType: ChartType
  config: ChartConfig
  configKeys: string[]
  data: ChartRow[]
  dataLength: number
  stackType: StackType

  margins: Margins
  plot: { width: number; height: number }
  ready: boolean

  xCenter: (index: number) => number
  bandwidth: number
  indexAtX: (px: number) => number
  barSlot: (index: number, seriesIndex: number, seriesCount: number) => { x: number; width: number }
  y: ScaleLinear<number, number>
  bands: Record<string, [number, number][]>
  max: number
  min: number

  selectedDataKey: string | null
  selectDataKey: (key: string | null) => void
  focusDataKey: string | null
  setFocusDataKey: (key: string | null) => void
  hoverIndex: number | null
  setHoverIndex: (index: number | null) => void
  markerIndex: number | null
  cursorX: number
  setCursorX: (px: number) => void
  isMouseInChart: boolean
  setMouseInChart: (over: boolean) => void
  hovered: boolean
  bloom: BloomInput
  bloomOnHover: boolean

  seriesSpecs: Record<string, SeriesSpec>
  registerSeries: (spec: SeriesSpec) => void
  unregisterSeries: (dataKey: string) => void

  animate: boolean
  animationDuration: number
  revision: number
  entranceDone: boolean
  markEntranceDone: () => void

  seedOf: (key: string) => PaletteSeed
  common: CommonChart
}

export type TooltipItem = {
  name: string
  label: string
  value: number
  seed: PaletteSeed
  dimmed: boolean
}

export type CommonChart = {
  names: string[]
  labelOf: (name: string) => string
  seedOf: (name: string) => PaletteSeed
  selectedDataKey: string | null
  selectDataKey: (key: string | null) => void
  focusDataKey: string | null
  setFocusDataKey: (key: string | null) => void
  hoverIndex: number | null
  heading: (index: number, labelKey?: string) => string | null
  itemsAt: (index: number) => TooltipItem[]
  ready: boolean
  tooltipLeft: number
  tooltipTop: number
}

export type PaintOpts = {
  variant: AreaVariant
  intensity: number
  dim: number
  stacked: boolean
  sparse?: number
}

export type BloomLevel = (typeof BLOOM_LEVELS)[keyof typeof BLOOM_LEVELS]

export type BloomBlend = (typeof BLOOM_BLENDS)[keyof typeof BLOOM_BLENDS]

export type BloomConfig = {
  blur: number
  brightness: number
  opacity: number
  saturate?: number
  blend?: BloomBlend
}

export type BloomInput = BloomLevel | BloomConfig

export type BloomStyle = {
  filter: string
  opacity: number
  mixBlendMode: BloomBlend
  imageRendering: 'auto'
}
export type PaletteRgb = [number, number, number]

export type DitherColor = (typeof DITHER_COLORS)[keyof typeof DITHER_COLORS]

export type PaletteSeed = { fill: PaletteRgb; line: PaletteRgb; star: PaletteRgb }
export type ColorInput = DitherColor | HexColor | PaletteSeed

export type RankedBarRow = {
  id: string
  label: string
  value: number
  color: ColorInput
  density?: number
  variant?: AreaVariant
  tooltipLabel?: string
  display?: string
  icon?: ComponentType<{ className?: string }>
}

export type RankedBarsProps = {
  rows: RankedBarRow[]
  max?: number
  valueFormatter?: (value: number, row: RankedBarRow) => string
  barHeight?: number
  variant?: AreaVariant
  animate?: boolean
  className?: string
}

export type Hover = { index: number; x: number; rootWidth: number }

export type RankedBarProps = {
  row: RankedBarRow
  index: number
  fraction: number
  barPx: number
  rowHeight: number
  variant: AreaVariant
  grown: boolean
  animate: boolean
  active: boolean
  dimmed: boolean
  rootRef: RefObject<HTMLDivElement | null>
  onHover: (hover: Hover | null) => void
  valueFormatter?: (value: number, row: RankedBarRow) => string
}

export type StackType = (typeof STACK_TYPES)[keyof typeof STACK_TYPES]

export type SeriesContextValue = {
  dataKey: string
  seed: PaletteSeed
  dimmed: boolean
}
export type TooltipVariant = (typeof TOOLTIP_VARIANTS)[keyof typeof TOOLTIP_VARIANTS]

export type ChartLayer = (typeof CHART_LAYERS)[keyof typeof CHART_LAYERS]

export type TextAnchor = TextAnchors[keyof TextAnchors]

export type TooltipContent = {
  index: number
  heading: string | null
  items: TooltipItem[]
}

export type Dimensions = { width: number; height: number }

export type XAxisTick = {
  value: unknown
  label: string
  index: number
  row: Record<string, unknown>
  x: number
  y: number
}

export type UseChartControllerInteractionResult = ReturnType<typeof useChartControllerInteraction>

export type UseChartControllerLayoutResult = ReturnType<typeof useChartControllerLayout>

export type UseChartControllerScalesResult = ReturnType<typeof useChartControllerScales>

export type UseChartControllerCommonResult = ReturnType<typeof useChartControllerCommon>
