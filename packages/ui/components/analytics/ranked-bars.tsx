import type { AnalyticsRankedBarsProps } from '#ui/types/interfaces/analytics'
import { RANKED_BAR_HEIGHT, RANKED_GRID } from '#ui/constants/analytics'
import { RankedBars as DitherRankedBars } from '#ui/components/dither-kit/ranked-bars'
import type { RankedBarRow } from '#ui/types/types/dither-kit'
import { slotInk } from '#ui/lib/chart-ink'
import { useChartInk } from '#ui/hooks/use-chart-ink'
import { useMemo } from 'react'
import { rankStep } from '#ui/lib/charts'
import { NothingToRank } from '#ui/components/analytics/nothing-to-rank'

export function RankedBars({ rows, ordinal = false, format }: AnalyticsRankedBarsProps) {
  const ink = useChartInk()
  const coloured = rows.some((row) => row.slot !== undefined)

  const bars = useMemo<RankedBarRow[]>(
    () =>
      rows.map((row, index) => ({
        id: row.id,
        label: row.label,
        value: row.value,
        tooltipLabel: row.tooltipLabel,
        icon: row.icon,
        color: rankStep(ink, row, index, ordinal, coloured),
        variant: ordinal || !coloured ? undefined : slotInk(ink, row.slot ?? null).variant,
      })),
    [rows, ordinal, coloured, ink],
  )

  if (rows.length === 0) return <NothingToRank />

  return (
    <DitherRankedBars
      rows={bars}
      barHeight={RANKED_BAR_HEIGHT}
      className={RANKED_GRID}
      valueFormatter={format ? (value) => format(value) : undefined}
    />
  )
}
