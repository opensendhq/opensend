import type { HexColor } from '#ui/types/types/lib'

export interface ChartSurfaces {
  DITHER: 'dither'
  PLAIN: 'plain'
}

export interface PlainPoint {
  x: number
  y: number
}

export interface PlainSeries {
  key: string
  color: string
  top: PlainPoint[]
  floor: PlainPoint[]
}

export interface ChartSeriesInkInput {
  slot: number | null
  color?: HexColor
}
