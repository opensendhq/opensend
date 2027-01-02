import { DashboardSettingsIntegrationsConnections } from '@/components/dashboard/dashboard-settings-integrations-connections'
import { DashboardSettingsIntegrationsDevelopers } from '@/components/dashboard/dashboard-settings-integrations-developers'
import { DashboardSettingsIntegrationsMail } from '@/components/dashboard/dashboard-settings-integrations-mail'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'

export function DashboardSettingsIntegrations() {
  const { view } = useDashboardSettingsPage()

  return (
    <DashboardSettingsPage>
      {view === DASHBOARD_SETTINGS_VIEW_IDS.DEVELOPERS ? (
        <DashboardSettingsIntegrationsDevelopers />
      ) : view === DASHBOARD_SETTINGS_VIEW_IDS.CONNECTIONS ? (
        <DashboardSettingsIntegrationsConnections />
      ) : (
        <DashboardSettingsIntegrationsMail />
      )}
    </DashboardSettingsPage>
  )
}
