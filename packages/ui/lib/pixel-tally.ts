import {
  PIXEL_TALLY_CELL,
  PIXEL_TALLY_LINES,
  PIXEL_TALLY_LONG,
  PIXEL_TALLY_PITCH,
  PIXEL_TALLY_SHORT_LABEL,
} from '#ui/constants/pixel'
import type { PixelTallyGroup } from '#ui/types/interfaces/pixel'

export const pixelTallySpan = (squares: number): number =>
  squares * PIXEL_TALLY_PITCH - (PIXEL_TALLY_PITCH - PIXEL_TALLY_CELL)

export const pixelTallyPath = (from: number, to: number, lines: number): string =>
  Array.from({ length: to - from }, (_, step) => {
    const index = from + step
    const x = Math.floor(index / lines) * PIXEL_TALLY_PITCH
    const y = (index % lines) * PIXEL_TALLY_PITCH
    return `M${x} ${y}h${PIXEL_TALLY_CELL}v${PIXEL_TALLY_CELL}h-${PIXEL_TALLY_CELL}z`
  }).join('')

export const pixelTallyIsLong = (
  groups: PixelTallyGroup[],
  total: number | undefined,
  lines: number = PIXEL_TALLY_LINES,
): boolean =>
  groups.some((group) =>
    group.rows.some((row) => (row.total ?? total ?? row.count) / lines > PIXEL_TALLY_LONG),
  )

export const pixelTallyIsNarrow = (groups: PixelTallyGroup[]): boolean =>
  groups.every((group) => group.rows.every((row) => row.label.length <= PIXEL_TALLY_SHORT_LABEL))
