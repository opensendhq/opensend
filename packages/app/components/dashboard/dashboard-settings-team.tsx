import { DashboardSettingsTeamList } from '@/components/dashboard/dashboard-settings-team-list'
import { DashboardSettingsTeamRoles } from '@/components/dashboard/dashboard-settings-team-roles'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'
import { useDashboardTeam } from '@/hooks/use-dashboard-team'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardSettingsTeam() {
  const { view } = useDashboardSettingsPage()
  const team = useDashboardTeam()

  if (view === DASHBOARD_SETTINGS_VIEW_IDS.ROLES) {
    return (
      <DashboardSettingsPage contentLabel={m['dashboard.settingsTeam.roles']()}>
        <DashboardSettingsTeamRoles team={team} />
      </DashboardSettingsPage>
    )
  }

  return <DashboardSettingsTeamList team={team} />
}
