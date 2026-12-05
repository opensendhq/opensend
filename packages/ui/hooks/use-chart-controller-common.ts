import type { CommonChart, PaletteSeed } from '#ui/types/types/dither-kit'
import type { UseChartControllerCommonOptions } from '#ui/types/interfaces/dither-kit'
import { PALETTE } from '#ui/constants/dither-kit'
import { seedOfColor } from '#ui/components/dither-kit/palette'
import { useCallback, useMemo } from 'react'
import { chartTooltipTop } from '#ui/lib/chart-tooltip'

export function useChartControllerCommon({
  config,
  configKeys,
  data,
  interaction,
  layout,
  scales,
}: UseChartControllerCommonOptions) {
  const { selectedDataKey, selectDataKey, focusDataKey, setFocusDataKey, hoverIndex, cursorX } =
    interaction
  const { ready, plotWidth, mLeft, mTop } = layout
  const { bands, y } = scales

  const seeds = useMemo(() => {
    const out: Record<string, PaletteSeed> = {}
    for (const [key, entry] of Object.entries(config)) out[key] = seedOfColor(entry.color)
    return out
  }, [config])
  const seedOf = useCallback((key: string) => seeds[key] ?? PALETTE.grey, [seeds])

  const common: CommonChart = useMemo(
    () => ({
      names: configKeys,
      labelOf: (n) => config[n]?.label ?? n,
      seedOf,
      selectedDataKey,
      selectDataKey,
      focusDataKey,
      setFocusDataKey,
      hoverIndex,
      ready,
      tooltipLeft: Math.max(48, Math.min(plotWidth + mLeft - 48, cursorX)),
      tooltipTop: chartTooltipTop(mTop, hoverIndex, configKeys, bands, y),
      heading: (i, labelKey) => (labelKey ? String(data[i]?.[labelKey] ?? '') : null),
      itemsAt: (i) =>
        configKeys.map((name) => {
          const raw = data[i]?.[name]
          return {
            name,
            label: config[name]?.label ?? name,
            value: typeof raw === 'number' ? raw : 0,
            seed: seedOf(name),
            dimmed: (() => {
              const emphasis = selectedDataKey ?? focusDataKey
              return emphasis !== null && emphasis !== name
            })(),
          }
        }),
    }),
    [
      configKeys,
      config,
      seedOf,
      selectedDataKey,
      selectDataKey,
      focusDataKey,
      setFocusDataKey,
      hoverIndex,
      ready,
      plotWidth,
      mLeft,
      mTop,
      cursorX,
      bands,
      y,
      data,
    ],
  )

  return { seedOf, common }
}
