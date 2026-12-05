import type { ChartYAxisProps } from '#ui/types/interfaces/dither-kit'
import { TEXT_ANCHORS, Y_AXIS_DEFAULT_TICK_COUNT } from '#ui/constants/dither-kit'
import { useChartPart } from '#ui/hooks/use-chart-part'

export function YAxis({ tickFormatter, tickCount = Y_AXIS_DEFAULT_TICK_COUNT }: ChartYAxisProps) {
  const ctx = useChartPart('YAxis')
  if (!ctx.ready) return null

  return (
    <g className="text-muted-foreground fill-current font-mono text-[10px]">
      {ctx.y.ticks(tickCount).map((t) => (
        <text
          key={t}
          x={-ctx.margins.left}
          y={ctx.y(t)}
          textAnchor={TEXT_ANCHORS.START}
          dominantBaseline="central"
          fill="currentColor"
        >
          {tickFormatter ? tickFormatter(t) : t}
        </text>
      ))}
    </g>
  )
}
