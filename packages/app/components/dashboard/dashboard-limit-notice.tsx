import {
  DASHBOARD_SETTINGS_TAB_IDS,
  DASHBOARD_SETTINGS_VIEW_IDS,
  dashboardSettingsPath,
} from '@/constants/dashboard'
import type { DashboardLimitNoticeProps } from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_SETTINGS_SEE_LIMITS } from '@/constants/dashboard-settings-labels'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardManages, dashboardPlanAwaits } from '@/lib/dashboard-plan-state'
import { m } from '@repo/messages/paraglide/messages'
import { Notice } from '@repo/ui/components/notice'
import { Warning } from '@phosphor-icons/react'
import { Link } from 'react-router'

export function DashboardLimitNotice({ children }: DashboardLimitNoticeProps) {
  const ownServer = useDashboardServer().data?.selfHosted === true
  const workspace = useDashboardWorkspace().data
  const manages = workspace ? dashboardManages(workspace) : false
  const plans =
    workspace && dashboardPlanAwaits(workspace)
      ? m['dashboard.settingsUsage.managePlan']()
      : m['dashboard.settingsUsage.comparePlans']()

  return (
    <Notice tone="warn" icon={Warning}>
      <span className="min-w-0 flex-1 basis-60">{children}</span>
      {ownServer || manages ? (
        <Link
          to={
            ownServer
              ? dashboardSettingsPath(
                  DASHBOARD_SETTINGS_TAB_IDS.SERVER,
                  DASHBOARD_SETTINGS_VIEW_IDS.LIMITS,
                )
              : dashboardSettingsPath(DASHBOARD_SETTINGS_TAB_IDS.BILLING)
          }
          className="font-medium underline underline-offset-2"
        >
          {ownServer ? DASHBOARD_SETTINGS_SEE_LIMITS() : plans}
        </Link>
      ) : null}
    </Notice>
  )
}
