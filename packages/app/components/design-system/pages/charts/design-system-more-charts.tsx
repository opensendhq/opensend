import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_SENDS_SERIES } from '@/constants/design-system-data'
import {
  DESIGN_SYSTEM_MORE_CHARTS_ALL,
  DESIGN_SYSTEM_MORE_CHARTS_HEIGHT,
  DESIGN_SYSTEM_MORE_CHARTS_RANGE,
  DESIGN_SYSTEM_MORE_CHARTS_WEEK,
} from '@/constants/design-system-more-charts'
import { designSystemMetricsViewOf } from '@/lib/design-system-metrics'
import { ActivityArea } from '@repo/ui/components/analytics/activity-area'
import { Columns } from '@repo/ui/components/analytics/columns'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { NothingToRank } from '@repo/ui/components/analytics/nothing-to-rank'
import { SlotSwatch } from '@repo/ui/components/analytics/slot-swatch'
import { ChartSurfaceContext } from '@repo/ui/components/dither-kit/chart-surface-context'
import { Panel } from '@repo/ui/components/overview/panel'
import { CHART_SURFACES } from '@repo/ui/constants/chart-surface'
import { AREA_VARIANTS } from '@repo/ui/constants/dither-kit'

export function DesignSystemMoreCharts() {
  const month = designSystemMetricsViewOf(
    DESIGN_SYSTEM_MORE_CHARTS_RANGE,
    DESIGN_SYSTEM_MORE_CHARTS_ALL,
    DESIGN_SYSTEM_MORE_CHARTS_ALL,
  )
  const week = designSystemMetricsViewOf(
    DESIGN_SYSTEM_MORE_CHARTS_WEEK,
    DESIGN_SYSTEM_MORE_CHARTS_ALL,
    DESIGN_SYSTEM_MORE_CHARTS_ALL,
  )
  const columns = week.rows.map((row) => ({
    id: String(row.tick),
    tick: String(row.tick),
    tooltipLabel: String(row.tooltipLabel),
    value: Number(row.delivered),
  }))

  return (
    <>
      <DesignSystemExample
        title="Lines and stacked areas"
        uses={['analytics/entity-stack', 'analytics/slot-swatch']}
        note="<EntityStack series rows overlaid height format> · a series may carry its own color"
        className="bg-background"
        bodyClassName="grid items-stretch gap-4 p-4 lg:grid-cols-2"
      >
        <Panel title="Overlaid" hint="Each event as its own line, from zero">
          <EntityStack
            overlaid
            series={month.series}
            rows={month.rows}
            height={DESIGN_SYSTEM_MORE_CHARTS_HEIGHT}
          />
        </Panel>
        <Panel title="Stacked" hint="The same series, each one resting on the one below">
          <EntityStack
            series={month.series}
            rows={month.rows}
            height={DESIGN_SYSTEM_MORE_CHARTS_HEIGHT}
          />
        </Panel>
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 text-support leading-5 lg:col-span-2">
          {month.series.map((entry) =>
            entry.color ? (
              <span key={entry.id} className="flex items-center gap-1.5">
                <SlotSwatch color={entry.color} variant={AREA_VARIANTS.GRADIENT} />
                {entry.label}
              </span>
            ) : null,
          )}
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Columns"
        uses={['analytics/columns']}
        note="<Columns data interval height label format>"
        className="bg-background"
        bodyClassName="grid items-stretch gap-4 p-4 lg:grid-cols-2"
      >
        <Panel title="Delivered" hint="Each day of the last 7 days">
          <Columns data={columns} label="Delivered" height={DESIGN_SYSTEM_MORE_CHARTS_HEIGHT} />
        </Panel>
        <Panel title="Bounce rate" hint="With a formatter on the axis and the tooltip">
          <Columns
            data={week.bounceRate.map((point) => ({
              id: point.day,
              tick: point.tick,
              tooltipLabel: point.tooltipLabel,
              value: point.count,
            }))}
            label="Bounce rate"
            height={DESIGN_SYSTEM_MORE_CHARTS_HEIGHT}
            format={(value) => `${value}%`}
          />
        </Panel>
      </DesignSystemExample>
      <DesignSystemExample
        title="When there is no picture"
        uses={['analytics/nothing-to-rank']}
        className="bg-background"
        bodyClassName="grid items-stretch gap-4 p-4 md:grid-cols-2"
      >
        <Panel title="Nothing to rank" hint="A ranking with no rows">
          <NothingToRank />
        </Panel>
      </DesignSystemExample>
      <DesignSystemExample
        title="Surface"
        uses={['dither-kit/chart-surface-context', 'dither-kit/plain-canvas']}
        note="plain is what the system draws · dither is what the old screens keep"
        className="bg-background"
        bodyClassName="grid items-stretch gap-4 p-4 lg:grid-cols-2"
      >
        <Panel title="Plain" hint="Smooth lines, soft fills, solid bars">
          <ActivityArea data={DESIGN_SYSTEM_SENDS_SERIES} label="Sent" />
        </Panel>
        <ChartSurfaceContext value={CHART_SURFACES.DITHER}>
          <Panel title="Dither" hint="The pixel look of the app this one started from">
            <ActivityArea data={DESIGN_SYSTEM_SENDS_SERIES} label="Sent" />
          </Panel>
        </ChartSurfaceContext>
      </DesignSystemExample>
    </>
  )
}
