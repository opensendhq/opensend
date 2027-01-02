import {
  DASHBOARD_SETTINGS_USAGE_SENDER_COLUMNS,
  DASHBOARD_SETTINGS_USAGE_SKELETON_CLASS,
  dashboardSettingsCount,
} from '@/constants/dashboard-settings'
import {
  DASHBOARD_LIVE_MS,
  DASHBOARD_LOADING_TITLE,
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
} from '@/constants/dashboard-live'
import { dashboardPeriodOf, dashboardUsageViewOf } from '@/lib/dashboard-usage'
import { DESIGN_SYSTEM_CHART_ACCENT } from '@/constants/design-system-context'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { ChartAccentContext } from '@repo/ui/lib/chart-accent-context'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { EMPTY_SLOT_SIZES, TONE_VALUES } from '@repo/ui/constants/ui'
import { Columns } from '@repo/ui/components/analytics/columns'
import { skipToken, useQuery } from '@tanstack/react-query'
import { Panel } from '@repo/ui/components/overview/panel'
import { DataTable } from '@repo/ui/components/data-table'
import { shownMessage } from '@repo/client/lib/shown-error'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { Skeleton } from '@repo/ui/components/skeleton'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { m } from '@repo/messages/paraglide/messages'
import { useMemo } from 'react'

export function DashboardSettingsUsageSending() {
  const senderColumns = useMemo(() => DASHBOARD_SETTINGS_USAGE_SENDER_COLUMNS(), [])
  const api = useDashboard()
  const workspace = useDashboardWorkspace()
  const renewsAt = workspace.data?.plan.renewsAt
  const span = renewsAt ? dashboardPeriodOf(renewsAt, workspace.dataUpdatedAt) : null
  const metrics = useQuery(
    api.metrics.get.queryOptions(
      span ? { range: TIME_RANGES.CUSTOM, from: span.start, to: span.last } : skipToken,
      { refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const usage =
    workspace.data && span ? dashboardUsageViewOf(workspace.data, metrics.data, span) : null
  const failed = metrics.isError && !metrics.data
  const figures = (usage?.figures ?? []).filter((figure) => !(failed && figure.loading))

  return (
    <ChartAccentContext value={DESIGN_SYSTEM_CHART_ACCENT}>
      <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {figures.map((figure) => (
            <StatTile
              key={figure.id}
              label={figure.label}
              value={figure.value}
              detail={figure.detail}
              loading={figure.loading}
            />
          ))}
        </div>
        <Panel
          title={m['dashboard.settingsUsage.emailsSentEachDay']()}
          hint={
            span
              ? m['dashboard.settingsUsage.todayIsStillCounting']({ label: span.label })
              : DASHBOARD_LOADING_TITLE()
          }
        >
          {failed ? (
            <EmptySlot
              size={EMPTY_SLOT_SIZES.COMPACT}
              tone={TONE_VALUES.ERROR}
              title={DASHBOARD_NOT_LOADED_TITLE()}
              description={shownMessage(metrics.error, () => DASHBOARD_NOT_LOADED_DESCRIPTION())}
              action={retryAction(() => void metrics.refetch())}
            />
          ) : usage && metrics.data ? (
            <>
              <p className="text-muted-foreground mb-4 text-sm">
                <AnimatedNumber
                  value={dashboardSettingsCount(usage.sent)}
                  className="text-foreground text-[15px] font-medium"
                />{' '}
                {m['dashboard.settingsUsage.emailsSoFar']()}
              </p>
              <Columns data={usage.columns} label={m['dashboard.settingsUsage.sent']()} />
            </>
          ) : (
            <Skeleton className={DASHBOARD_SETTINGS_USAGE_SKELETON_CLASS} />
          )}
        </Panel>
        <div>
          <SectionHeading
            title={m['dashboard.settingsUsage.biggestSenders']()}
            description={m['dashboard.settingsUsage.emailsSentThisPeriod']()}
          />
          <DataTable
            items={metrics.data ? usage?.senders : undefined}
            columns={senderColumns}
            itemKey={(row) => row.id}
            isLoading={!usage || metrics.isPending}
            isError={metrics.isError}
            onRetry={() => void metrics.refetch()}
            empty={{ title: m['dashboard.settingsUsage.nothingWasSentThis']() }}
          />
          <p className="text-muted-foreground text-support mt-3 leading-5">
            {m['dashboard.settingsUsage.countsAreInUtc']()}
          </p>
        </div>
      </div>
    </ChartAccentContext>
  )
}
