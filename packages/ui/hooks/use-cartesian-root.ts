import { useChartController } from '#ui/hooks/use-chart-controller'
import { useChartDimensions } from '#ui/hooks/use-chart-dimensions'
import type { CartesianRow } from '#ui/types/types/dither-kit'
import type { CartesianRootProps } from '#ui/types/interfaces/dither-kit'
import {
  BLOOM_LEVELS,
  DEFAULT_MARGINS,
  STACK_TYPES,
  CHART_ANIMATION_MS,
} from '#ui/constants/dither-kit'

export function useCartesianRoot<TData extends CartesianRow>({
  chartType,
  data,
  config,
  stackType = STACK_TYPES.DEFAULT,
  margins: marginsProp,
  animate = true,
  animationDuration = CHART_ANIMATION_MS,
  replayToken = 0,
  markerIndex = null,
  hovered = false,
  bloom = BLOOM_LEVELS.OFF,
  bloomOnHover = false,
  onHoverChange,
  defaultSelectedDataKey = null,
  onSelectionChange,
}: CartesianRootProps<TData>) {
  const { ref, size } = useChartDimensions<HTMLDivElement>()
  const margins = { ...DEFAULT_MARGINS, ...marginsProp }

  const ctx = useChartController({
    chartType,
    data: data as Record<string, unknown>[],
    config,
    stackType,
    dimensions: size,
    margins,
    animate,
    animationDuration,
    replayToken,
    markerIndex,
    hovered,
    bloom,
    bloomOnHover,
    defaultSelectedDataKey,
    onSelectionChange,
  })

  const onMove = (clientX: number) => {
    const el = ref.current
    if (!el) return
    if (ctx.dataLength === 0) {
      if (ctx.hoverIndex !== null) {
        ctx.setHoverIndex(null)
        onHoverChange?.(null)
      }
      return
    }
    const rect = el.getBoundingClientRect()
    const px = clientX - rect.left - margins.left
    const index = ctx.indexAtX(px)
    ctx.setHoverIndex(index)
    ctx.setCursorX(clientX - rect.left)
    onHoverChange?.(index)
  }

  return { ref, size, margins, ctx, onMove }
}
