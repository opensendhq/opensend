import type {
  AreaVariant,
  Bars,
  BloomInput,
  CartesianChartProps,
  CartesianRow,
  ChartConfig,
  ChartContextValue,
  ChartLayer,
  ChartRow,
  ChartType,
  Dimensions,
  Margins,
  RankedBarRow,
  SeriesKind,
  SeriesProps,
  StackType,
  TooltipContent,
  TooltipVariant,
  UseChartControllerCommonResult,
  UseChartControllerInteractionResult,
  UseChartControllerLayoutResult,
  UseChartControllerScalesResult,
  XAxisTick,
} from '#ui/types/types/dither-kit'
import type { ComponentType, ReactNode, Ref, RefObject } from 'react'

export interface CartesianSeriesProps extends SeriesProps {
  part: string
  kind: SeriesKind
}

export interface ChartLayeredComponent {
  chartLayer?: ChartLayer
}

export interface CartesianRootProps<TData extends CartesianRow> extends CartesianChartProps<TData> {
  chartType: ChartType
  Canvas: ComponentType
}

export interface ChartControllerOptions {
  chartType: ChartType
  data: ChartRow[]
  config: ChartConfig
  stackType: StackType
  dimensions: Dimensions
  margins: Margins
  animate?: boolean
  animationDuration?: number
  replayToken?: number
  markerIndex?: number | null
  hovered?: boolean
  bloom?: BloomInput
  bloomOnHover?: boolean
  defaultSelectedDataKey?: string | null
  onSelectionChange?: (key: string | null) => void
}

export interface ChartGridProps {
  horizontal?: boolean
  vertical?: boolean
  strokeDasharray?: string
}

export interface ComputedBands {
  bands: Record<string, [number, number][]>
  max: number
  min: number
}

export interface ChartTooltipProps {
  labelKey?: string
  valueFormatter?: (value: number, name: string) => string
  variant?: TooltipVariant
  renderContent?: (content: TooltipContent) => ReactNode
}

export interface ChartXAxisProps {
  dataKey?: string
  tickFormatter?: (value: unknown, index: number) => string
  renderTick?: (tick: XAxisTick) => ReactNode
  tickWidth?: number
  tickMargin?: number
  maxTicks?: number
}

export interface ChartYAxisProps {
  tickFormatter?: (value: number) => string
  tickCount?: number
}

export interface BarLoopArgs {
  canvas: HTMLCanvasElement
  bloomCanvas: HTMLCanvasElement | null
  cols: number
  rows: number
  width: number
  animate: boolean
  state: RefObject<ChartContextValue>
  targets: RefObject<Record<string, Bars>>
}

export interface CartesianChildLayers {
  back: ReactNode[]
  svg: ReactNode[]
  dom: ReactNode[]
}

export interface UseRankedBarOptions {
  row: RankedBarRow
  fraction: number
  barPx: number
  variant: AreaVariant
  active: boolean
}

export interface RankedBarFillProps {
  canvasRef: Ref<HTMLCanvasElement>
  width: number
  barPx: number
  radius: number
  index: number
  grown: boolean
  animate: boolean
  dimmed: boolean
  color?: string
}

export interface ChartTypes {
  AREA: 'area'
  BAR: 'bar'
  PIE: 'pie'
  RADAR: 'radar'
}

export interface AreaVariants {
  GRADIENT: 'gradient'
  DOTTED: 'dotted'
  HATCHED: 'hatched'
  SOLID: 'solid'
}

export interface StrokeVariants {
  SOLID: 'solid'
  DASHED: 'dashed'
}

export interface SeriesKinds {
  AREA: 'area'
  BAR: 'bar'
}

export interface BloomLevels {
  OFF: 'off'
  LOW: 'low'
  HIGH: 'high'
  AURA: 'aura'
}

export interface BloomBlends {
  PLUS_LIGHTER: 'plus-lighter'
  SCREEN: 'screen'
  LIGHTEN: 'lighten'
}

export interface DitherColors {
  GREEN: 'green'
  BLUE: 'blue'
  PURPLE: 'purple'
  PINK: 'pink'
  ORANGE: 'orange'
  RED: 'red'
  GREY: 'grey'
}

export interface StackTypes {
  DEFAULT: 'default'
  STACKED: 'stacked'
  PERCENT: 'percent'
}

export interface TooltipVariants {
  DEFAULT: 'default'
  FROSTED_GLASS: 'frosted-glass'
}

export interface ChartLayers {
  BACK: 'back'
  DOM: 'dom'
  SVG: 'svg'
}

export interface TextAnchors {
  START: 'start'
  MIDDLE: 'middle'
  END: 'end'
}

export interface UseChartControllerInteractionOptions {
  defaultSelectedDataKey: string | null
  onSelectionChange?: (key: string | null) => void
}

export interface UseChartControllerLayoutOptions {
  margins: Margins
  dimensions: Dimensions
  revision: number
  animate: boolean
}

export interface UseChartControllerScalesOptions {
  chartType: ChartType
  data: ChartRow[]
  configKeys: string[]
  stackType: StackType
  plotWidth: number
  plotHeight: number
}

export interface UseChartControllerCommonOptions {
  config: ChartConfig
  configKeys: string[]
  data: ChartRow[]
  interaction: UseChartControllerInteractionResult
  layout: UseChartControllerLayoutResult
  scales: UseChartControllerScalesResult
}

export interface ChartContextSettings {
  chartType: ChartType
  config: ChartConfig
  configKeys: string[]
  data: ChartRow[]
  stackType: StackType
  markerIndex: number | null
  hovered: boolean
  bloom: BloomInput
  bloomOnHover: boolean
  animate: boolean
  animationDuration: number
  revision: number
}

export interface UseChartControllerValueOptions {
  settings: ChartContextSettings
  interaction: UseChartControllerInteractionResult
  layout: UseChartControllerLayoutResult
  scales: UseChartControllerScalesResult
  palette: UseChartControllerCommonResult
}
