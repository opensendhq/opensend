import type { ActivityAreaProps } from '#ui/types/interfaces/analytics'
import { ENTRANCE_MS, GRID_DASH, DEFAULT_SERIES_LABEL } from '#ui/constants/analytics'
import type { ChartConfig } from '#ui/types/types/dither-kit'
import { BLOOM_LEVELS } from '#ui/constants/dither-kit'
import { AreaChart } from '#ui/components/dither-kit/area-chart'
import { Tooltip } from '#ui/components/dither-kit/tooltip'
import { YAxis } from '#ui/components/dither-kit/y-axis'
import { XAxis } from '#ui/components/dither-kit/x-axis'
import { Grid } from '#ui/components/dither-kit/grid'
import { Area } from '#ui/components/dither-kit/area'
import { useChartInk } from '#ui/hooks/use-chart-ink'
import { useMemo } from 'react'
import { countTick } from '#ui/lib/charts'

export function ActivityArea({ data, label = DEFAULT_SERIES_LABEL(), format }: ActivityAreaProps) {
  const ink = useChartInk()
  const config = useMemo<ChartConfig>(() => ({ count: { label, color: ink.series } }), [ink, label])

  return (
    <AreaChart
      data={data}
      config={config}
      className="h-56 w-full"
      bloom={BLOOM_LEVELS.OFF}
      animationDuration={ENTRANCE_MS}
      replayToken={ink.token}
    >
      <Grid horizontal strokeDasharray={GRID_DASH} />
      <XAxis dataKey="tick" />
      <YAxis tickFormatter={format ?? countTick} />
      <Tooltip labelKey="tooltipLabel" valueFormatter={format} />
      <Area dataKey="count" />
    </AreaChart>
  )
}
