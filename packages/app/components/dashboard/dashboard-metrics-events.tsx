import {
  DESIGN_SYSTEM_METRICS_ALL,
  DESIGN_SYSTEM_METRICS_BOUNCE_LIMIT,
  DESIGN_SYSTEM_METRICS_CHART_HEIGHT,
  DESIGN_SYSTEM_METRICS_COMPLAINT_LIMIT,
  DESIGN_SYSTEM_METRICS_DOMAIN_COLUMNS,
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
} from '@/constants/design-system-metrics'
import {
  DASHBOARD_METRICS_DESCRIPTION,
  DASHBOARD_METRICS_TILES_CLASS,
} from '@/constants/dashboard-statistics'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { DESIGN_SYSTEM_METRICS_DEFAULT_TIME } from '@/constants/dashboard-list-windows'
import {
  CONTROL_TRIGGER_SIZES,
  CONTROL_TRIGGER_WIDTHS,
  TONE_VALUES,
} from '@repo/ui/constants/ui'
import { DashboardMetricsTabs } from '@/components/dashboard/dashboard-metrics-tabs'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { StackedColumns } from '@repo/ui/components/analytics/stacked-columns'
import { ActivityArea } from '@repo/ui/components/analytics/activity-area'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { RankedBars } from '@repo/ui/components/analytics/ranked-bars'
import { DASHBOARD_METRICS_TABS } from '@/constants/dashboard-tabs'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/time-range'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { useDashboardUntracked } from '@/hooks/use-dashboard-untracked'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { designSystemPercent } from '@/lib/design-system-metrics'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { dashboardMetricsShown, dashboardMetricsViewOf } from '@/lib/dashboard-metrics'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardTime } from '@/hooks/use-dashboard-time'
import { dashboardWindowOf } from '@/lib/dashboard-filters'
import { Panel } from '@repo/ui/components/overview/panel'
import { DataTable } from '@repo/ui/components/data-table'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { dashboardFailureText } from '@/lib/dashboard-toasts'
import { DASHBOARD_NOT_LOADED_TITLE } from '@/constants/dashboard-live'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { useMemo } from 'react'

export function DashboardMetricsEvents() {
  const [time, setTime] = useDashboardTime(DESIGN_SYSTEM_METRICS_DEFAULT_TIME)
  const [domain, setDomain] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.DOMAIN,
    DESIGN_SYSTEM_METRICS_ALL,
  )
  const [picked, setEvent] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.EVENT,
    DESIGN_SYSTEM_METRICS_ALL,
    valuesOf(DESIGN_SYSTEM_METRICS_EVENTS),
  )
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
  const way = useDashboardServerWay()
  const untracked = useDashboardUntracked()
  const engaged = (metrics.data?.totals.opened ?? 0) + (metrics.data?.totals.clicked ?? 0)
  const uncounted = engaged === 0 ? untracked : null
  const isUncounted = uncounted !== null
  const event = dashboardMetricsShown(picked, isUncounted) ? picked : DESIGN_SYSTEM_METRICS_ALL
  const view = dashboardMetricsViewOf(metrics.data, event, isUncounted)
  const { sent, events } = view.totals
  const rates = metrics.data?.rates
  const columns = useMemo(
    () =>
      DESIGN_SYSTEM_METRICS_DOMAIN_COLUMNS().filter(({ id }) =>
        dashboardMetricsShown(id, isUncounted),
      ),
    [isUncounted],
  )
  const loading = metrics.isPending
  const failed = metrics.isError && !metrics.data

  return (
    <ShellPage
      title={m['dashboard.metricsEvents.metrics']()}
      description={DASHBOARD_METRICS_DESCRIPTION()}
      contentLabel={m['dashboard.metricsEvents.figuresAndCharts']()}
      tabs={
        way === null ? <DashboardMetricsTabs value={DASHBOARD_METRICS_TABS.METRICS} /> : undefined
      }
      actions={
        <>
          <Select value={domain} onValueChange={setDomain}>
            <SelectTrigger
              size={CONTROL_TRIGGER_SIZES.SM}
              width={CONTROL_TRIGGER_WIDTHS.FILTER}
              aria-label={m['dashboard.metricsEvents.domain']()}
              data-demo="metrics-domain"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DESIGN_SYSTEM_METRICS_ALL}>
                {m['dashboard.metricsEvents.allDomains']()}
              </SelectItem>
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
              label={m['dashboard.metricsEvents.dates']()}
              text={TIME_RANGE_LABELS()[time.range]}
              value={time}
              onChange={setTime}
              defaultRange={TIME_RANGES.MONTH}
            />
          </span>
        </>
      }
    >
      {failed ? (
        <EmptySlot
          framed
          tone={TONE_VALUES.ERROR}
          title={DASHBOARD_NOT_LOADED_TITLE()}
          description={dashboardFailureText(metrics.error)}
          action={retryAction(() => void metrics.refetch())}
        />
      ) : (
        <div className="grid gap-4">
          <div className={DASHBOARD_METRICS_TILES_CLASS}>
            <StatTile
              label={m['dashboard.metricsEvents.emails']()}
              value={sent.toLocaleString()}
              detail={view.hint}
              loading={loading}
            />
            <StatTile
              label={m['dashboard.metricsEvents.deliverability']()}
              value={designSystemPercent(rates?.delivered ?? 0)}
              detail={m['dashboard.metricsEvents.accepted']({
                delivered: events.delivered.toLocaleString(),
              })}
              loading={loading}
            />
            <StatTile
              label={m['dashboard.metricsEvents.openRate']()}
              value={
                uncounted === null
                  ? designSystemPercent(rates?.opened ?? 0)
                  : m['dashboard.metricsEvents.notCounted']()
              }
              detail={
                uncounted === null
                  ? m['dashboard.metricsEvents.openedClicked']({
                      opened: events.opened.toLocaleString(),
                      clicked: events.clicked.toLocaleString(),
                    })
                  : m['dashboard.metricsEvents.notCountedBy']({ name: uncounted })
              }
              loading={loading}
            />
            <StatTile
              label={m['dashboard.metricsEvents.bounceRate']()}
              value={designSystemPercent(rates?.bounced ?? 0)}
              detail={m['dashboard.metricsEvents.returnedComplaints']({
                bounced: events.bounced.toLocaleString(),
                complained: events.complained.toLocaleString(),
              })}
              loading={loading}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              wide
              title={m['dashboard.metricsEvents.events']()}
              hint={view.hint}
              action={
                <Select value={event} onValueChange={setEvent}>
                  <SelectTrigger
                    aria-label={m['dashboard.metricsEvents.events2']()}
                    data-demo="metrics-event"
                    size={CONTROL_TRIGGER_SIZES.SM}
                    width={CONTROL_TRIGGER_WIDTHS.FILTER}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DESIGN_SYSTEM_METRICS_ALL}>
                      {m['dashboard.metricsEvents.allEvents']()}
                    </SelectItem>
                    {DESIGN_SYSTEM_METRICS_EVENT_LIST.filter(({ id }) =>
                      dashboardMetricsShown(id, isUncounted),
                    ).map((entry) => (
                      <SelectItem key={entry.id} value={entry.id}>
                        {entry.label()}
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
            <Panel
              wide
              title={m['dashboard.metricsEvents.byDomain']()}
              hint={m['dashboard.metricsEvents.pickARowTo']()}
            >
              <DataTable
                items={view.domains}
                columns={columns}
                itemKey={(row) => row.id}
                rowLabel={(row) => row.name}
                rowCurrent={(row) => row.id === domain}
                onRowClick={(row) =>
                  setDomain(row.id === domain ? DESIGN_SYSTEM_METRICS_ALL : row.id)
                }
                isLoading={loading}
                isError={metrics.isError}
                onRetry={() => void metrics.refetch()}
                empty={{ title: m['dashboard.metricsEvents.noDomainsYet']() }}
              />
            </Panel>
            <Panel
              title={m['dashboard.metricsEvents.bounceRate2']()}
              hint={DESIGN_SYSTEM_METRICS_BOUNCE_LIMIT()}
            >
              <ActivityArea
                data={view.bounceRate}
                label={m['dashboard.metricsEvents.bounceRate3']()}
                format={(value) => `${value}%`}
              />
            </Panel>
            <Panel
              title={m['dashboard.metricsEvents.complaintRate']()}
              hint={DESIGN_SYSTEM_METRICS_COMPLAINT_LIMIT()}
            >
              <ActivityArea
                data={view.complaintRate}
                label={m['dashboard.metricsEvents.complaintRate2']()}
                format={(value) => `${value}%`}
              />
            </Panel>
            <Panel
              title={m['dashboard.metricsEvents.byWeekday']()}
              hint={
                isUncounted
                  ? m['dashboard.metricsEvents.deliveredAndBounced']()
                  : m['dashboard.metricsEvents.deliveredOpenedAndBounced']()
              }
            >
              <StackedColumns series={view.weekdaySeries} rows={view.weekdays} />
            </Panel>
            <Panel
              title={m['dashboard.metricsEvents.topSendingDomains']()}
              hint={m['dashboard.metricsEvents.byEmailsAccepted']()}
            >
              <RankedBars rows={view.ranked} />
            </Panel>
          </div>
        </div>
      )}
    </ShellPage>
  )
}
