import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import { DASHBOARD_SETTINGS_SEE_LIMITS } from '@/constants/dashboard-settings'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import type { DashboardLimitNoticeProps } from '@/types/interfaces/dashboard-settings'
import { Warning } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Notice } from '@repo/ui/components/notice'
import { Link } from 'react-router'

export function DashboardLimitNotice({ children }: DashboardLimitNoticeProps) {
  const ownServer = useDashboardServer().data?.selfHosted === true

  return (
    <Notice tone="warn" icon={Warning}>
      <span className="min-w-0 flex-1 basis-60">{children}</span>
      <Link
        to={dashboardSettingsPath(
          ownServer ? DASHBOARD_SETTINGS_TAB_IDS.SERVER : DASHBOARD_SETTINGS_TAB_IDS.BILLING,
        )}
        className="font-medium underline underline-offset-2"
      >
        {ownServer
          ? DASHBOARD_SETTINGS_SEE_LIMITS()
          : m['dashboard.settingsUsage.comparePlans']()}
      </Link>
    </Notice>
  )
}
