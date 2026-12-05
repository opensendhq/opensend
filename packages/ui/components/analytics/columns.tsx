import type { ColumnsProps } from '#ui/types/interfaces/analytics'
import {
  ENTRANCE_MS,
  GRID_DASH,
  COLUMN_CHART_DEFAULT_HEIGHT,
  DEFAULT_SERIES_LABEL,
} from '#ui/constants/analytics'
import type { ChartConfig } from '#ui/types/types/dither-kit'
import { BLOOM_LEVELS } from '#ui/constants/dither-kit'
import { BarChart } from '#ui/components/dither-kit/bar-chart'
import { Tooltip } from '#ui/components/dither-kit/tooltip'
import { YAxis } from '#ui/components/dither-kit/y-axis'
import { XAxis } from '#ui/components/dither-kit/x-axis'
import { Grid } from '#ui/components/dither-kit/grid'
import { useChartInk } from '#ui/hooks/use-chart-ink'
import { useMemo } from 'react'
import { Bar } from '#ui/components/dither-kit/bar'
import { countTick } from '#ui/lib/charts'

export function Columns({
  data,
  interval = 0,
  height = COLUMN_CHART_DEFAULT_HEIGHT,
  label = DEFAULT_SERIES_LABEL(),
  format,
}: ColumnsProps) {
  const ink = useChartInk()
  const config = useMemo<ChartConfig>(() => ({ value: { label, color: ink.series } }), [ink, label])

  return (
    <div className="w-full" style={{ height }}>
      <BarChart
        data={data}
        config={config}
        bloom={BLOOM_LEVELS.OFF}
        animationDuration={ENTRANCE_MS}
        replayToken={ink.token}
      >
        <Grid horizontal strokeDasharray={GRID_DASH} />
        <XAxis dataKey="tick" maxTicks={Math.max(1, Math.ceil(data.length / (interval + 1)))} />
        <YAxis tickFormatter={format ?? countTick} />
        <Tooltip labelKey="tooltipLabel" valueFormatter={format} />
        <Bar dataKey="value" />
      </BarChart>
    </div>
  )
}
