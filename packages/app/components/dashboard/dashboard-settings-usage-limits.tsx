import {
  DASHBOARD_SETTINGS_TAB_IDS,
  DASHBOARD_SETTINGS_VIEW_IDS,
  dashboardSettingsPath,
} from '@/constants/dashboard'
import { DASHBOARD_LOADING_TITLE, DASHBOARD_PLAN_SUFFIX } from '@/constants/dashboard-live'
import { DASHBOARD_SETTINGS_SEE_LIMITS } from '@/constants/dashboard-settings-labels'
import { DashboardUsageGroups } from '@/components/dashboard/dashboard-usage-groups'
import { DashboardLimitNotice } from '@/components/dashboard/dashboard-limit-notice'
import { dashboardPeriodOf, dashboardUsageViewOf } from '@/lib/dashboard-usage'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { ArrowRight, CalendarBlank } from '@phosphor-icons/react'
import { IconTile } from '@repo/ui/components/icon-tile'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { Link } from 'react-router'

export function DashboardSettingsUsageLimits() {
  const workspace = useDashboardWorkspace()
  const ownServer = useDashboardServer().data?.selfHosted === true
  const renewsAt = workspace.data?.plan.renewsAt
  const span = renewsAt ? dashboardPeriodOf(renewsAt, workspace.dataUpdatedAt) : null
  const usage =
    workspace.data && span ? dashboardUsageViewOf(workspace.data, undefined, span) : null

  return (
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
              <Link
                to={
                  ownServer
                    ? dashboardSettingsPath(
                        DASHBOARD_SETTINGS_TAB_IDS.SERVER,
                        DASHBOARD_SETTINGS_VIEW_IDS.LIMITS,
                      )
                    : dashboardSettingsPath(DASHBOARD_SETTINGS_TAB_IDS.BILLING)
                }
                data-demo="usage-plan"
                className="no-underline"
              >
                {ownServer
                  ? DASHBOARD_SETTINGS_SEE_LIMITS()
                  : m['dashboard.settingsUsage.managePlan']()}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        {usage?.notice ? <DashboardLimitNotice>{usage.notice}</DashboardLimitNotice> : null}
      </div>
      {usage ? <DashboardUsageGroups groups={usage.groups} /> : null}
    </div>
  )
}
