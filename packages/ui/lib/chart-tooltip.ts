import type { ChartContextValue } from '#ui/types/types/dither-kit'

export const chartTooltipTop = (
  mTop: number,
  hoverIndex: number | null,
  configKeys: string[],
  bands: ChartContextValue['bands'],
  y: ChartContextValue['y'],
): number => {
  const floor = mTop + 44
  if (hoverIndex == null) return floor
  let minY = Number.POSITIVE_INFINITY
  for (const key of configKeys) {
    const b = bands[key]?.[hoverIndex]
    if (b) minY = Math.min(minY, y(b[1]))
  }
  if (!Number.isFinite(minY)) return floor
  return Math.max(floor, mTop + minY)
}
