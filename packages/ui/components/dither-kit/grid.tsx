import { CHART_LAYERS, GRID_DEFAULT_DASH } from '#ui/constants/dither-kit'
import type { ChartGridProps } from '#ui/types/interfaces/dither-kit'
import { columnKey } from '#ui/lib/chart-context'
import { useChartPart } from '#ui/hooks/use-chart-part'

export function Grid({
  horizontal = true,
  vertical = false,
  strokeDasharray = GRID_DEFAULT_DASH,
}: ChartGridProps) {
  const ctx = useChartPart('Grid')
  if (!ctx.ready) return null
  const { width } = ctx.plot

  return (
    <g className="stroke-border" strokeDasharray={strokeDasharray}>
      {horizontal &&
        ctx.y
          .ticks(4)
          .map((t) => <line key={`h-${t}`} x1={0} x2={width} y1={ctx.y(t)} y2={ctx.y(t)} />)}
      {vertical &&
        ctx.data.map((_, i) => (
          <line
            key={columnKey('v', i)}
            x1={ctx.xCenter(i) ?? 0}
            x2={ctx.xCenter(i) ?? 0}
            y1={0}
            y2={ctx.plot.height}
          />
        ))}
    </g>
  )
}

Grid.chartLayer = CHART_LAYERS.BACK
