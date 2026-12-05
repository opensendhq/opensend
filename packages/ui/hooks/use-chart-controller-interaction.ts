import type { SeriesSpec } from '#ui/types/types/dither-kit'
import type { UseChartControllerInteractionOptions } from '#ui/types/interfaces/dither-kit'
import { useCallback, useState } from 'react'

export function useChartControllerInteraction({
  defaultSelectedDataKey,
  onSelectionChange,
}: UseChartControllerInteractionOptions) {
  const [selectedDataKey, setSelectedDataKey] = useState<string | null>(defaultSelectedDataKey)
  const [focusDataKey, setFocusDataKey] = useState<string | null>(null)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [cursorX, setCursorX] = useState(0)
  const [isMouseInChart, setMouseInChart] = useState(false)
  const [seriesSpecs, setSeriesSpecs] = useState<Record<string, SeriesSpec>>({})

  const registerSeries = useCallback((spec: SeriesSpec) => {
    setSeriesSpecs((prev) => {
      const cur = prev[spec.dataKey]
      return cur &&
        cur.kind === spec.kind &&
        cur.variant === spec.variant &&
        cur.strokeVariant === spec.strokeVariant
        ? prev
        : { ...prev, [spec.dataKey]: spec }
    })
  }, [])
  const unregisterSeries = useCallback((dataKey: string) => {
    setSeriesSpecs((prev) => {
      if (!(dataKey in prev)) return prev
      const next = { ...prev }
      delete next[dataKey]
      return next
    })
  }, [])

  const selectDataKey = useCallback(
    (key: string | null) => {
      setSelectedDataKey(key)
      onSelectionChange?.(key)
    },
    [onSelectionChange],
  )

  return {
    selectedDataKey,
    selectDataKey,
    focusDataKey,
    setFocusDataKey,
    hoverIndex,
    setHoverIndex,
    cursorX,
    setCursorX,
    isMouseInChart,
    setMouseInChart,
    seriesSpecs,
    registerSeries,
    unregisterSeries,
  }
}
