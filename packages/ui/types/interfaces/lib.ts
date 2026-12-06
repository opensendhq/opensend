import type { GlassSource, Settle } from '#ui/types/types/lib'

export interface TrackBox {
  left: number
  top: number
  width: number
  height: number
}

export interface GlassTrackKinds {
  HOVER: 'hover'
  HIGHLIGHT: 'highlight'
}

export interface GlassSources {
  POINTER: 'pointer'
  FOCUS: 'focus'
}

export interface GlassTrackState {
  item: HTMLElement | null
  last: HTMLElement | null
  hover: HTMLElement | null
  watched: HTMLElement | null
  box: TrackBox | null
  lead: GlassSource
  leaving: number
}

export interface PageItem {
  key: string
  page: number | null
}

export interface TrpcErrorData {
  code?: string
  messageKey?: string
  messageParams?: Record<string, string | number>
}

export interface PendingStepUp {
  promise: Promise<boolean>
  settle: Settle
}

export interface ParsedLength {
  amount: number
  unit: string
}

export interface Hsv {
  h: number
  s: number
  v: number
}

export interface LengthRules {
  units: readonly string[]
  keywords?: readonly string[]
  min?: number
  defaultUnit: string
}

export interface NudgeModifiers {
  shiftKey: boolean
  altKey: boolean
}

export interface RowPicks {
  selected: string[]
  anchor: string | null
  span: string[]
}

export interface ChartInkSurfaces {
  LIGHT: 'light'
  DARK: 'dark'
}

export interface RangeKeys {
  H1: '1h'
  H24: '24h'
  D7: '7d'
  D30: '30d'
  D90: '90d'
  Y1: '1y'
  ALL: 'all'
}
