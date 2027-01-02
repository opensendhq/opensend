import { getLocale } from '@repo/messages/paraglide/runtime'
import { DESIGN_SYSTEM_METRICS_ALL } from '@/constants/design-system-metrics'
import {
  SITE_METRICS_CHART_HEIGHT,
  SITE_METRICS_TILES_CLASS,
  SITE_METRICS_TILES_WIDE_CLASS,
  siteMetricsView,
} from '@/constants/site-metrics'
import { designSystemPercent } from '@/lib/design-system-metrics'
import type { SiteMetricsBoardProps } from '@/types/interfaces/site-metrics'
import { m } from '@repo/messages/paraglide/messages'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { Badge } from '@repo/ui/components/badge'
import { Panel } from '@repo/ui/components/overview/panel'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { FigureContext } from '@repo/ui/lib/figure-context'
import { useMemo } from 'react'

export function SiteMetricsBoard({
  range,
  domain = DESIGN_SYSTEM_METRICS_ALL,
  event = DESIGN_SYSTEM_METRICS_ALL,
  tiles = true,
  wide = false,
  filter,
  height = SITE_METRICS_CHART_HEIGHT,
}: SiteMetricsBoardProps) {
  const view = useMemo(() => siteMetricsView(range, domain, event), [range, domain, event])
  const { sent, events } = view.totals

  return (
    <div className="grid min-w-0 gap-4">
      {tiles ? (
        <div className={wide ? SITE_METRICS_TILES_WIDE_CLASS : SITE_METRICS_TILES_CLASS}>
          <StatTile
            label={m['homepage.console.metricsEmails']()}
            value={sent.toLocaleString(getLocale())}
            detail={m['site.metrics.emailsDetail']({ count: view.rows.length })}
          />
          <StatTile
            label={m['homepage.console.metricsDeliverability']()}
            value={designSystemPercent(events.delivered / sent)}
            detail={m['homepage.console.metricsDeliverabilityDetail']({
              count: events.delivered.toLocaleString(getLocale()),
            })}
          />
          <StatTile
            label={m['homepage.console.metricsOpenRate']()}
            value={designSystemPercent(events.opened / events.delivered)}
            detail={m['homepage.console.metricsOpenRateDetail']({
              count: events.opened.toLocaleString(getLocale()),
            })}
          />
          <StatTile
            label={m['homepage.console.metricsBounceRate']()}
            value={designSystemPercent(events.bounced / sent)}
            detail={m['homepage.console.metricsBounceRateDetail']({
              bounced: events.bounced.toLocaleString(getLocale()),
              complained: events.complained.toLocaleString(getLocale()),
            })}
          />
        </div>
      ) : null}
      <FigureContext value>
        <Panel
          title={m['homepage.console.metricsChart']()}
          hint={m['site.metrics.chartHint']({ count: view.rows.length })}
          action={filter ? <Badge variant={TIMELINE_TONES.NEUTRAL}>{filter}</Badge> : undefined}
        >
          <EntityStack overlaid series={view.series} rows={view.rows} height={height} />
        </Panel>
      </FigureContext>
    </div>
  )
}
