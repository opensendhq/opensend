import { DashboardSettingsTeamInviteDialog } from '@/components/dashboard/dashboard-settings-team-invite-dialog'
import { DashboardSettingsTeamMembers } from '@/components/dashboard/dashboard-settings-team-members'
import { DashboardSettingsTeamToolbar } from '@/components/dashboard/dashboard-settings-team-toolbar'
import { DashboardSettingsTeamAction } from '@/components/dashboard/dashboard-settings-team-action'
import { DashboardSettingsTeamRoles } from '@/components/dashboard/dashboard-settings-team-roles'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { useDashboardTeamFilters } from '@/hooks/use-dashboard-team-filters'
import { DASHBOARD_TEAM_MEMBERS_TITLE } from '@/constants/dashboard-list-copy'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboardTeam } from '@/hooks/use-dashboard-team'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardSettingsTeam() {
  const { view } = useDashboardSettingsPage()
  const ownsServer = useDashboardServer().data?.owner === true
  const team = useDashboardTeam()
  const filters = useDashboardTeamFilters()
  const everyone = team.members ?? []

  if (view === DASHBOARD_SETTINGS_VIEW_IDS.ROLES) {
    return (
      <DashboardSettingsPage contentLabel={m['dashboard.settingsTeam.roles']()}>
        <DashboardSettingsTeamRoles team={team} />
      </DashboardSettingsPage>
    )
  }

  return (
    <DashboardSettingsPage
      description={team.seats ? <AnimatedNumber value={team.seats} /> : undefined}
      actions={<DashboardSettingsTeamAction team={team} />}
      toolbar={<DashboardSettingsTeamToolbar filters={filters} />}
      contentLabel={DASHBOARD_TEAM_MEMBERS_TITLE()}
    >
      <DashboardSettingsTeamMembers team={team} matches={filters.matches} />
      <DashboardSettingsTeamInviteDialog
        linked={ownsServer}
        open={team.inviting}
        onOpenChange={team.setInviting}
        members={everyone.flatMap((member) => (member.invitation ? [] : [member.email]))}
        invited={everyone.flatMap((member) => (member.invitation ? [member.email] : []))}
        busy={team.sending}
        onInvite={team.invite}
      />
    </DashboardSettingsPage>
  )
}
