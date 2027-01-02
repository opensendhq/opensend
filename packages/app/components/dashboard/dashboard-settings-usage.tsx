import { DashboardSettingsUsageLimits } from '@/components/dashboard/dashboard-settings-usage-limits'
import { DashboardSettingsUsageSending } from '@/components/dashboard/dashboard-settings-usage-sending'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'

export function DashboardSettingsUsage() {
  const { view } = useDashboardSettingsPage()

  return (
    <DashboardSettingsPage>
      {view === DASHBOARD_SETTINGS_VIEW_IDS.SENDING ? (
        <DashboardSettingsUsageSending />
      ) : (
        <DashboardSettingsUsageLimits />
      )}
    </DashboardSettingsPage>
  )
}
