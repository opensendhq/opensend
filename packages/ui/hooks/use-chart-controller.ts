import type { ChartContextValue } from '#ui/types/types/dither-kit'
import { BLOOM_LEVELS, CHART_ANIMATION_MS } from '#ui/constants/dither-kit'
import type { ChartControllerOptions } from '#ui/types/interfaces/dither-kit'
import { useMemo } from 'react'
import { useRevision } from '#ui/hooks/use-revision'
import { useChartControllerInteraction } from '#ui/hooks/use-chart-controller-interaction'
import { useChartControllerLayout } from '#ui/hooks/use-chart-controller-layout'
import { useChartControllerScales } from '#ui/hooks/use-chart-controller-scales'
import { useChartControllerCommon } from '#ui/hooks/use-chart-controller-common'
import { useChartControllerValue } from '#ui/hooks/use-chart-controller-value'

export function useChartController({
  chartType,
  data,
  config,
  stackType,
  dimensions,
  margins,
  animate = true,
  animationDuration = CHART_ANIMATION_MS,
  replayToken = 0,
  markerIndex = null,
  hovered = false,
  bloom = BLOOM_LEVELS.OFF,
  bloomOnHover = false,
  defaultSelectedDataKey = null,
  onSelectionChange,
}: ChartControllerOptions): ChartContextValue {
  const configKeys = useMemo(() => Object.keys(config), [config])
  const revision = useRevision(data, replayToken)

  const interaction = useChartControllerInteraction({ defaultSelectedDataKey, onSelectionChange })
  const layout = useChartControllerLayout({ margins, dimensions, revision, animate })
  const scales = useChartControllerScales({
    chartType,
    data,
    configKeys,
    stackType,
    plotWidth: layout.plotWidth,
    plotHeight: layout.plotHeight,
  })
  const palette = useChartControllerCommon({
    config,
    configKeys,
    data,
    interaction,
    layout,
    scales,
  })

  return useChartControllerValue({
    settings: {
      chartType,
      config,
      configKeys,
      data,
      stackType,
      markerIndex,
      hovered,
      bloom,
      bloomOnHover,
      animate,
      animationDuration,
      revision,
    },
    interaction,
    layout,
    scales,
    palette,
  })
}
