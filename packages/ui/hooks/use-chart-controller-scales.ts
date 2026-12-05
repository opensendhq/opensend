import {
  buildBandScale,
  buildXScale,
  buildYScale,
  computeBands,
  indexAtBand,
  nearestIndex,
} from '#ui/components/dither-kit/scales'
import { CHART_TYPES, STACK_TYPES } from '#ui/constants/dither-kit'
import type { UseChartControllerScalesOptions } from '#ui/types/interfaces/dither-kit'
import { useCallback, useMemo } from 'react'

export function useChartControllerScales({
  chartType,
  data,
  configKeys,
  stackType,
  plotWidth,
  plotHeight,
}: UseChartControllerScalesOptions) {
  const { bands, max, min } = useMemo(
    () => computeBands(data, configKeys, stackType),
    [data, configKeys, stackType],
  )

  const isBar = chartType === CHART_TYPES.BAR
  const xPoint = useMemo(() => buildXScale(data.length, plotWidth), [data.length, plotWidth])
  const xBand = useMemo(() => buildBandScale(data.length, plotWidth), [data.length, plotWidth])
  const bandwidth = isBar ? xBand.bandwidth() : 0
  const xCenter = useCallback(
    (i: number) => (isBar ? (xBand(i) ?? 0) + xBand.bandwidth() / 2 : (xPoint(i) ?? 0)),
    [isBar, xBand, xPoint],
  )
  const indexAtX = useCallback(
    (px: number) =>
      isBar ? indexAtBand(px, data.length, plotWidth) : nearestIndex(px, data.length, plotWidth),
    [isBar, data.length, plotWidth],
  )
  const stacked = stackType === STACK_TYPES.STACKED || stackType === STACK_TYPES.PERCENT
  const barSlot = useCallback(
    (i: number, si: number, n: number) => {
      const center = xCenter(i)
      if (stacked) {
        const w = bandwidth * 0.9
        return { x: center - w / 2, width: w }
      }
      const slot = bandwidth / Math.max(n, 1)
      return {
        x: center - bandwidth / 2 + si * slot + slot * 0.08,
        width: slot * 0.84,
      }
    },
    [xCenter, stacked, bandwidth],
  )
  const y = useMemo(() => buildYScale(min, max, plotHeight), [min, max, plotHeight])

  return { bands, max, min, xCenter, bandwidth, indexAtX, barSlot, y }
}
