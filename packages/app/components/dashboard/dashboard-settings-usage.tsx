import {
  DASHBOARD_SETTINGS_SEE_LIMITS,
  DASHBOARD_SETTINGS_USAGE_SENDER_COLUMNS,
  dashboardSettingsCount,
} from '@/constants/dashboard-settings'
import {
  DASHBOARD_LIVE_MS,
  DASHBOARD_LOADING_TITLE,
  DASHBOARD_PLAN_SUFFIX,
} from '@/constants/dashboard-live'
import { DashboardUsageGroups } from '@/components/dashboard/dashboard-usage-groups'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import { dashboardPeriodOf, dashboardUsageViewOf } from '@/lib/dashboard-usage'
import { DESIGN_SYSTEM_CHART_ACCENT } from '@/constants/design-system-data'
import { ArrowRight, CalendarBlank, Warning } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { m } from '@repo/messages/paraglide/messages'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { ChartAccentContext } from '@repo/ui/hooks/use-chart-ink'
import { Columns } from '@repo/ui/components/analytics/columns'
import { skipToken, useQuery } from '@tanstack/react-query'
import { Panel } from '@repo/ui/components/overview/panel'
import { DataTable } from '@repo/ui/components/data-table'
import { IconTile } from '@repo/ui/components/icon-tile'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { Notice } from '@repo/ui/components/notice'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { useMemo } from 'react'
import { Link } from 'react-router'

export function DashboardSettingsUsage() {
  const settingsUsageSenderColumns = useMemo(() => DASHBOARD_SETTINGS_USAGE_SENDER_COLUMNS(), [])
  const api = useDashboard()
  const workspace = useDashboardWorkspace()
  const ownServer = useDashboardServer().data?.selfHosted === true
  const billing = dashboardSettingsPath(
    ownServer ? DASHBOARD_SETTINGS_TAB_IDS.SERVER : DASHBOARD_SETTINGS_TAB_IDS.BILLING,
  )
  const renewsAt = workspace.data?.plan.renewsAt
  const span = renewsAt ? dashboardPeriodOf(renewsAt, workspace.dataUpdatedAt) : null
  const metrics = useQuery(
    api.metrics.get.queryOptions(
      span ? { range: TIME_RANGES.CUSTOM, from: span.start, to: span.last } : skipToken,
      { refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const view =
    workspace.data && span ? dashboardUsageViewOf(workspace.data, metrics.data, span) : null
  const loading = !view

  return (
    <ChartAccentContext value={DESIGN_SYSTEM_CHART_ACCENT}>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <div className="bg-card rounded-surface flex flex-wrap items-center gap-x-5 gap-y-4 border p-5">
            <IconTile icon={CalendarBlank} size="lg" />
            <div className="min-w-0 flex-1 basis-60">
              <p className="text-muted-foreground text-xs font-medium">
                {m['dashboard.settingsUsage.currentPeriod']()}
              </p>
              <p className="text-foreground mt-1 text-[15px] font-medium">
                {span?.label ?? DASHBOARD_LOADING_TITLE()}
              </p>
              {span ? (
                <p className="text-muted-foreground mt-0.5 text-sm">
                  {m['dashboard.settingsUsage.dayOfEveryCount']({
                    day: span.day,
                    days: span.days,
                    renewal: span.renewal,
                  })}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {workspace.data ? (
                <Badge variant="neutral">
                  {workspace.data.plan.name} {DASHBOARD_PLAN_SUFFIX}
                </Badge>
              ) : null}
              <Button asChild variant="outline" size="sm">
                <Link to={billing} data-demo="usage-plan" className="no-underline">
                  {ownServer
                    ? DASHBOARD_SETTINGS_SEE_LIMITS()
                    : m['dashboard.settingsUsage.managePlan']()}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(view?.figures ?? []).map((figure) => (
              <StatTile
                key={figure.id}
                label={figure.label}
                value={figure.value}
                detail={figure.detail}
              />
            ))}
          </div>
          {view?.notice ? (
            <Notice tone="warn" icon={Warning}>
              <span className="min-w-0 flex-1 basis-60">{view.notice}</span>
              <Link to={billing} className="font-medium underline underline-offset-2">
                {ownServer
                  ? DASHBOARD_SETTINGS_SEE_LIMITS()
                  : m['dashboard.settingsUsage.comparePlans']()}
              </Link>
            </Notice>
          ) : null}
        </div>
        {view ? <DashboardUsageGroups groups={view.groups} /> : null}
        <Panel
          title={m['dashboard.settingsUsage.emailsSentEachDay']()}
          hint={
            span
              ? m['dashboard.settingsUsage.todayIsStillCounting']({ label: span.label })
              : DASHBOARD_LOADING_TITLE()
          }
        >
          <p className="text-muted-foreground mb-4 text-sm">
            <span className="text-foreground text-[15px] font-medium tabular-nums">
              {dashboardSettingsCount(view?.sent ?? 0)}
            </span>{' '}
            {m['dashboard.settingsUsage.emailsSoFar']()}
          </p>
          <Columns data={view?.columns ?? []} label={m['dashboard.settingsUsage.sent']()} />
        </Panel>
        <div>
          <SectionHeading
            title={m['dashboard.settingsUsage.biggestSenders']()}
            description={m['dashboard.settingsUsage.emailsSentThisPeriod']()}
          />
          <DataTable
            items={metrics.data ? view?.senders : undefined}
            columns={settingsUsageSenderColumns}
            itemKey={(row) => row.id}
            isLoading={loading || metrics.isPending}
            isError={metrics.isError}
            onRetry={() => void metrics.refetch()}
            empty={{ title: m['dashboard.settingsUsage.nothingWasSentThis']() }}
          />
          <p className="text-muted-foreground mt-3 text-support leading-5">
            {m['dashboard.settingsUsage.countsAreInUtc']()}
          </p>
        </div>
      </div>
    </ChartAccentContext>
  )
}
