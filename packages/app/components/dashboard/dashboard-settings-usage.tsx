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
import { DashboardSettingsUsageRow } from '@/components/dashboard/dashboard-settings-usage-row'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { dashboardPeriodOf, dashboardUsageViewOf } from '@/lib/dashboard-usage'
import { DESIGN_SYSTEM_CHART_ACCENT } from '@/constants/design-system-data'
import { ArrowRight, CalendarBlank, Warning } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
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
import { Link } from 'react-router'

export function DashboardSettingsUsage() {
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
              <p className="text-muted-foreground text-xs font-medium">Current period</p>
              <p className="text-foreground mt-1 text-[15px] font-medium">
                {span?.label ?? DASHBOARD_LOADING_TITLE}
              </p>
              {span ? (
                <p className="text-muted-foreground mt-0.5 text-sm">
                  Day {span.day} of {span.days}. Every count resets on {span.renewal}.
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
                  {ownServer ? DASHBOARD_SETTINGS_SEE_LIMITS : 'Manage plan'}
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
                {ownServer ? DASHBOARD_SETTINGS_SEE_LIMITS : 'Compare plans'}
              </Link>
            </Notice>
          ) : null}
        </div>
        {(view?.groups ?? []).map((group) => (
          <SettingsSection
            key={group.id}
            title={group.title}
            description={group.description}
            className="mb-0"
          >
            {group.meters.map((meter) => (
              <DashboardSettingsUsageRow key={meter.id} meter={meter} />
            ))}
          </SettingsSection>
        ))}
        <Panel
          title="Emails sent each day"
          hint={span ? `${span.label}. Today is still counting.` : DASHBOARD_LOADING_TITLE}
        >
          <p className="text-muted-foreground mb-4 text-sm">
            <span className="text-foreground text-[15px] font-medium tabular-nums">
              {dashboardSettingsCount(view?.sent ?? 0)}
            </span>{' '}
            emails so far
          </p>
          <Columns data={view?.columns ?? []} label="Sent" />
        </Panel>
        <div>
          <SectionHeading
            title="Biggest senders"
            description="Emails sent this period, by the domain they left from."
          />
          <DataTable
            items={metrics.data ? view?.senders : undefined}
            columns={DASHBOARD_SETTINGS_USAGE_SENDER_COLUMNS}
            itemKey={(row) => row.id}
            isLoading={loading || metrics.isPending}
            isError={metrics.isError}
            onRetry={() => void metrics.refetch()}
            empty={{ title: 'Nothing was sent this period' }}
          />
          <p className="text-muted-foreground mt-3 text-support leading-5">Counts are in UTC.</p>
        </div>
      </div>
    </ChartAccentContext>
  )
}
