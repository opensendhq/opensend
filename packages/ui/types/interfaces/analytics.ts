import type { RankedRow, StackRow, StackSeries, TimePoint } from '#ui/types/types/analytics'
import type { HexColor } from '#ui/types/types/lib'
import type { MenuSectionReset } from '#ui/types/interfaces/ui'
import type { TimePreset, TimeRange } from '@repo/api/types/types/ranges'
import type { AreaVariant } from '#ui/types/types/dither-kit'
import type { ControlTriggerSize, ControlTriggerWidth } from '#ui/types/types/ui'
import type { ReactNode } from 'react'

export interface ActivityAreaProps {
  data: TimePoint[]
  label?: string
  format?: (value: number) => string
}

export interface SlotSwatchProps {
  color: HexColor
  variant: AreaVariant
}

export interface EntityStackProps {
  series: StackSeries[]
  rows: StackRow[]
  overlaid?: boolean
  height?: number
  format?: (value: number) => string
}

export interface AnalyticsRankedBarsProps {
  rows: RankedRow[]
  ordinal?: boolean
  format?: (value: number) => string
}

export interface ColumnPoint {
  id: string
  tick: string
  value: number
  tooltipLabel: string
}

export interface ColumnsProps {
  data: ColumnPoint[]
  interval?: number
  height?: number
  label?: string
  format?: (value: number) => string
}

export interface StackedColumnsProps {
  series: StackSeries[]
  rows: StackRow[]
  interval?: number
  height?: number
  format?: (value: number) => string
}

export interface StatTileProps {
  label: string
  value: string
  detail?: ReactNode
  loading?: boolean
}

export interface TimeFilterValues {
  range: TimeRange
  from: string
  to: string
}

export interface TimeRangeLimit {
  days?: number
  presets?: TimePreset[]
  note?: string
}

export interface TimeRangeOptionsProps {
  value: TimeFilterValues
  onChange: (next: TimeFilterValues) => void
  defaultRange: TimePreset
  limit?: TimeRangeLimit
  reset?: MenuSectionReset | null
  heading?: string
}

export interface TimeRangeFilterProps extends TimeRangeOptionsProps {
  label: string
  text?: string
  size?: ControlTriggerSize
  width?: ControlTriggerWidth
}

export interface TimeRangeSpan {
  from: string
  to: string
}

export interface TimeRangeDaysProps {
  from: string
  to: string
  min?: string
  max: string
  onChange: (from: string, to: string) => void
}
