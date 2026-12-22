import type { StackedColumnsProps } from '#ui/types/interfaces/analytics'
import { ENTRANCE_MS, GRID_DASH, COLUMN_CHART_DEFAULT_HEIGHT } from '#ui/constants/analytics'
import type { ChartConfig } from '#ui/types/types/dither-kit'
import { BLOOM_LEVELS, STACK_TYPES } from '#ui/constants/dither-kit'
import { BarChart } from '#ui/components/dither-kit/bar-chart'
import { Tooltip } from '#ui/components/dither-kit/tooltip'
import { YAxis } from '#ui/components/dither-kit/y-axis'
import { XAxis } from '#ui/components/dither-kit/x-axis'
import { seriesInk } from '#ui/lib/chart-ink'
import { Grid } from '#ui/components/dither-kit/grid'
import { useChartInk } from '#ui/hooks/use-chart-ink'
import { useMemo } from 'react'
import { Bar } from '#ui/components/dither-kit/bar'
import { Hint } from '#ui/components/hint'
import { countTick } from '#ui/lib/charts'
import { SlotSwatch } from '#ui/components/analytics/slot-swatch'
import { AnimatedNumber } from '#ui/components/animated-number'

export function StackedColumns({
  series,
  rows,
  interval = 0,
  height = COLUMN_CHART_DEFAULT_HEIGHT,
  format,
}: StackedColumnsProps) {
  const ink = useChartInk()
  const config = useMemo<ChartConfig>(
    () =>
      series.reduce<ChartConfig>((built, entity) => {
        built[entity.id] = { label: entity.label, color: seriesInk(ink, entity).color }
        return built
      }, {}),
    [series, ink],
  )

  return (
    <div>
      <div className="w-full" style={{ height }}>
        <BarChart
          data={rows}
          config={config}
          stackType={STACK_TYPES.STACKED}
          bloom={BLOOM_LEVELS.OFF}
          animationDuration={ENTRANCE_MS}
          replayToken={ink.token}
        >
          <Grid horizontal strokeDasharray={GRID_DASH} />
          <XAxis dataKey="tick" maxTicks={Math.max(1, Math.ceil(rows.length / (interval + 1)))} />
          <YAxis tickFormatter={format ?? countTick} />
          <Tooltip labelKey="tooltipLabel" valueFormatter={format} />
          {series.map((entity) => (
            <Bar key={entity.id} dataKey={entity.id} variant={seriesInk(ink, entity).variant} />
          ))}
        </BarChart>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {series.map((entity) => (
          <li key={entity.id} className="flex min-w-0 items-center gap-1.5">
            <SlotSwatch {...seriesInk(ink, entity)} />
            <Hint label={entity.label}>
              <span className="text-muted-foreground min-w-0 truncate text-[11px]">
                {entity.label}
              </span>
            </Hint>
            <span className="text-foreground shrink-0 text-[11px] tabular-nums">
              <AnimatedNumber value={format ? format(entity.total) : entity.total} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
