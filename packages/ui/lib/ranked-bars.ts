import { getLocale } from '@repo/messages/paraglide/runtime'
import { MIN_DENSITY } from '#ui/constants/dither-kit'
import type { RankedBarRow } from '#ui/types/types/dither-kit'

export function densityOf(density: number | undefined): number {
  if (density === undefined || Number.isNaN(density)) return 1
  return Math.min(1, Math.max(MIN_DENSITY, density))
}

export function figureOf(row: RankedBarRow, format?: (value: number, row: RankedBarRow) => string) {
  if (row.display !== undefined) return row.display
  return format ? format(row.value, row) : row.value.toLocaleString(getLocale())
}
