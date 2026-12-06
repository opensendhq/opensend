import {
  DESIGN_SYSTEM_METRICS_ALL,
  DESIGN_SYSTEM_METRICS_BOUNCE_LIMIT,
  DESIGN_SYSTEM_METRICS_CHART_HEIGHT,
  DESIGN_SYSTEM_METRICS_COMPLAINT_LIMIT,
  DESIGN_SYSTEM_METRICS_DEFAULT_TIME,
  DESIGN_SYSTEM_METRICS_DOMAIN_COLUMNS,
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
} from '@/constants/design-system-metrics'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { CONTROL_TRIGGER_SIZES, CONTROL_TRIGGER_WIDTHS } from '@repo/ui/constants/ui'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { StackedColumns } from '@repo/ui/components/analytics/stacked-columns'
import { ActivityArea } from '@repo/ui/components/analytics/activity-area'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { RankedBars } from '@repo/ui/components/analytics/ranked-bars'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { designSystemPercent } from '@/lib/design-system-metrics'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/analytics'
import { dashboardMetricsViewOf } from '@/lib/dashboard-metrics'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { Panel } from '@repo/ui/components/overview/panel'
import { DataTable } from '@repo/ui/components/data-table'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { dashboardWindowOf } from '@/lib/dashboard-rows'
import { useState } from 'react'

export function DashboardMetrics() {
  const [time, setTime] = useState(DESIGN_SYSTEM_METRICS_DEFAULT_TIME)
  const [domain, setDomain] = useState(DESIGN_SYSTEM_METRICS_ALL)
  const [event, setEvent] = useState(DESIGN_SYSTEM_METRICS_ALL)
  const api = useDashboard()
  const metrics = useQuery(
    api.metrics.get.queryOptions(
      {
        ...dashboardWindowOf(time),
        domain: domain === DESIGN_SYSTEM_METRICS_ALL ? undefined : domain,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const view = dashboardMetricsViewOf(metrics.data, event)
  const { sent, events } = view.totals
  const rates = metrics.data?.rates
  const loading = metrics.isPending

  return (
    <ShellPage
      title="Metrics"
      description="Volume, delivery and engagement over time."
      contentLabel="Figures and charts"
      actions={
        <>
          <Select value={domain} onValueChange={setDomain}>
            <SelectTrigger
              size={CONTROL_TRIGGER_SIZES.SM}
              width={CONTROL_TRIGGER_WIDTHS.FILTER}
              aria-label="Domain"
              data-demo="metrics-domain"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DESIGN_SYSTEM_METRICS_ALL}>All domains</SelectItem>
              {view.domains.map((entry) => (
                <SelectItem key={entry.id} value={entry.id}>
                  {entry.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span data-demo="metrics-time" className="contents">
            <TimeRangeFilter
              size={CONTROL_TRIGGER_SIZES.SM}
              label="Dates"
              text={TIME_RANGE_LABELS()[time.range]}
              value={time}
              onChange={setTime}
              defaultRange={TIME_RANGES.MONTH}
            />
          </span>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile
            label="Emails"
            value={sent.toLocaleString()}
            detail={view.hint}
            loading={loading}
          />
          <StatTile
            label="Deliverability"
            value={designSystemPercent(rates?.delivered ?? 0)}
            detail={`${events.delivered.toLocaleString()} accepted`}
            loading={loading}
          />
          <StatTile
            label="Open rate"
            value={designSystemPercent(rates?.opened ?? 0)}
            detail={`${events.opened.toLocaleString()} opened, ${events.clicked.toLocaleString()} clicked`}
            loading={loading}
          />
          <StatTile
            label="Bounce rate"
            value={designSystemPercent(rates?.bounced ?? 0)}
            detail={`${events.bounced.toLocaleString()} returned, ${events.complained.toLocaleString()} complaints`}
            loading={loading}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            wide
            title="Events"
            hint={view.hint}
            action={
              <Select value={event} onValueChange={setEvent}>
                <SelectTrigger
                  aria-label="Events"
                  data-demo="metrics-event"
                  size={CONTROL_TRIGGER_SIZES.SM}
                  width={CONTROL_TRIGGER_WIDTHS.FILTER}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={DESIGN_SYSTEM_METRICS_ALL}>All events</SelectItem>
                  {DESIGN_SYSTEM_METRICS_EVENT_LIST.map((entry) => (
                    <SelectItem key={entry.id} value={entry.id}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          >
            <EntityStack
              overlaid
              series={view.series}
              rows={view.rows}
              height={DESIGN_SYSTEM_METRICS_CHART_HEIGHT}
            />
          </Panel>
          <Panel wide title="By domain" hint="Pick a row to see only that domain.">
            <DataTable
              items={view.domains}
              columns={DESIGN_SYSTEM_METRICS_DOMAIN_COLUMNS}
              itemKey={(row) => row.id}
              rowLabel={(row) => row.name}
              rowCurrent={(row) => row.id === domain}
              onRowClick={(row) =>
                setDomain(row.id === domain ? DESIGN_SYSTEM_METRICS_ALL : row.id)
              }
              isLoading={loading}
              isError={metrics.isError}
              onRetry={() => void metrics.refetch()}
              empty={{ title: 'No domains yet' }}
            />
          </Panel>
          <Panel title="Bounce rate" hint={DESIGN_SYSTEM_METRICS_BOUNCE_LIMIT}>
            <ActivityArea
              data={view.bounceRate}
              label="Bounce rate"
              format={(value) => `${value}%`}
            />
          </Panel>
          <Panel title="Complaint rate" hint={DESIGN_SYSTEM_METRICS_COMPLAINT_LIMIT}>
            <ActivityArea
              data={view.complaintRate}
              label="Complaint rate"
              format={(value) => `${value}%`}
            />
          </Panel>
          <Panel title="By weekday" hint="Delivered, opened and bounced on each day of the week">
            <StackedColumns series={view.weekdaySeries} rows={view.weekdays} />
          </Panel>
          <Panel title="Top sending domains" hint="By emails accepted">
            <RankedBars rows={view.ranked} />
          </Panel>
        </div>
      </div>
    </ShellPage>
  )
}
