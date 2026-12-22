import type { EntityStackProps } from '#ui/types/interfaces/analytics'
import { ENTRANCE_MS, GRID_DASH } from '#ui/constants/analytics'
import type { ChartConfig } from '#ui/types/types/dither-kit'
import { BLOOM_LEVELS, STACK_TYPES } from '#ui/constants/dither-kit'
import { AreaChart } from '#ui/components/dither-kit/area-chart'
import { Tooltip } from '#ui/components/dither-kit/tooltip'
import { YAxis } from '#ui/components/dither-kit/y-axis'
import { XAxis } from '#ui/components/dither-kit/x-axis'
import { seriesInk } from '#ui/lib/chart-ink'
import { Grid } from '#ui/components/dither-kit/grid'
import { Area } from '#ui/components/dither-kit/area'
import { useChartInk } from '#ui/hooks/use-chart-ink'
import { useMemo } from 'react'
import { Hint } from '#ui/components/hint'
import { NothingToRank } from '#ui/components/analytics/nothing-to-rank'
import { countTick } from '#ui/lib/charts'
import { SlotSwatch } from '#ui/components/analytics/slot-swatch'
import { AnimatedNumber } from '#ui/components/animated-number'

export function EntityStack({
  series,
  rows,
  overlaid = false,
  height,
  format,
}: EntityStackProps) {
  const ink = useChartInk()
  const config = useMemo<ChartConfig>(
    () =>
      series.reduce<ChartConfig>((built, entity) => {
        built[entity.id] = { label: entity.label, color: seriesInk(ink, entity).color }
        return built
      }, {}),
    [series, ink],
  )

  if (rows.length === 0) return <NothingToRank />

  return (
    <div>
      <div
        className={height === undefined ? 'h-56 w-full' : 'w-full'}
        style={height === undefined ? undefined : { height }}
      >
        <AreaChart
          data={rows}
          config={config}
          stackType={overlaid ? STACK_TYPES.DEFAULT : STACK_TYPES.STACKED}
          bloom={BLOOM_LEVELS.OFF}
          animationDuration={ENTRANCE_MS}
          replayToken={ink.token}
        >
          <Grid horizontal strokeDasharray={GRID_DASH} />
          <XAxis dataKey="tick" />
          <YAxis tickFormatter={format ?? countTick} />
          <Tooltip labelKey="tooltipLabel" valueFormatter={format} />
          {series.map((entity) => (
            <Area key={entity.id} dataKey={entity.id} variant={seriesInk(ink, entity).variant} />
          ))}
        </AreaChart>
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
