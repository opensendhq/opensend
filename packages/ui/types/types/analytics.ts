import type { ComponentType } from 'react'
import type { HexColor } from '#ui/types/types/lib'

export type TimePoint = { day: string; count: number; tick: string; tooltipLabel: string }

export type StackSeries = {
  id: string
  label: string
  total: number
  slot: number | null
  color?: HexColor
}

export type StackRow = Record<string, string | number>

export type RankedRow = {
  id: string
  label: string
  value: number
  tooltipLabel?: string
  slot?: number | null
  icon?: ComponentType<{ className?: string }>
}
