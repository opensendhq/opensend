import { getLocale } from '@repo/messages/paraglide/runtime'
import { HOMEPAGE_CONSOLE_CHART_HEIGHT, HOMEPAGE_CONSOLE_EVENTS } from '@/constants/homepage-console'
import { designSystemPercent } from '@/lib/design-system-metrics'
import { homepageChartOf } from '@/lib/homepage-chart'
import { m } from '@repo/messages/paraglide/messages'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { Panel } from '@repo/ui/components/overview/panel'
import { useMemo } from 'react'

export function HomepageConsoleMetrics() {
  const chart = useMemo(() => homepageChartOf(HOMEPAGE_CONSOLE_EVENTS), [])
  const { sent, events } = chart.totals

  return (
    <div className="grid gap-4">
      <div data-cascade className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label={m['homepage.console.metricsEmails']()}
          value={sent.toLocaleString(getLocale())}
          detail={m['homepage.console.metricsEmailsDetail']()}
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
      <Panel
        title={m['homepage.console.metricsChart']()}
        hint={m['homepage.console.metricsChartHint']()}
      >
        <EntityStack
          overlaid
          series={chart.series}
          rows={chart.rows}
          height={HOMEPAGE_CONSOLE_CHART_HEIGHT}
        />
      </Panel>
    </div>
  )
}
