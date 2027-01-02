import { getLocale } from '@repo/messages/paraglide/runtime'
import { CHAR_PX, TEXT_ANCHORS } from '#ui/constants/dither-kit'
import type { TextAnchor } from '#ui/types/types/dither-kit'
import type { ChartInk, HexColor } from '#ui/types/types/lib'
import type { RankedRow } from '#ui/types/types/analytics'
import { orderedInk, slotInk } from '#ui/lib/chart-ink'

export const countTick = (value: number) => (Number.isInteger(value) ? value.toLocaleString(getLocale()) : '')

export function rankStep(
  ink: ChartInk,
  row: RankedRow,
  index: number,
  ordinal: boolean,
  coloured: boolean,
): HexColor {
  if (ordinal) return orderedInk(ink, index)
  if (!coloured) return ink.series
  return slotInk(ink, row.slot ?? null).color
}

export const tickAnchor = (x: number, width: number, label: string): TextAnchor => {
  const half = (label.length * CHAR_PX) / 2
  if (x < half) return TEXT_ANCHORS.START
  if (x > width - half) return TEXT_ANCHORS.END
  return TEXT_ANCHORS.MIDDLE
}
