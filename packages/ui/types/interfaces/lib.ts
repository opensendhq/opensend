import type { GlassSource, Settle } from '#ui/types/types/lib'
import type { ComponentType } from 'react'

export interface LateModule<Props = object> {
  default: ComponentType<Props>
}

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

export interface KeptStatuses {
  FULFILLED: 'fulfilled'
  REJECTED: 'rejected'
}

export interface ChartInkSurfaces {
  LIGHT: 'light'
  DARK: 'dark'
}
