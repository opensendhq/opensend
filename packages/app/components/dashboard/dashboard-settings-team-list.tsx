import { DashboardSettingsTeamInviteDialog } from '@/components/dashboard/dashboard-settings-team-invite-dialog'
import { DashboardSettingsTeamMembers } from '@/components/dashboard/dashboard-settings-team-members'
import { DashboardSettingsTeamToolbar } from '@/components/dashboard/dashboard-settings-team-toolbar'
import { DashboardSettingsTeamAction } from '@/components/dashboard/dashboard-settings-team-action'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import type { DashboardSettingsTeamProps } from '@/types/interfaces/dashboard-settings'
import { useDashboardTeamFilters } from '@/hooks/use-dashboard-team-filters'
import { DASHBOARD_TEAM_MEMBERS_TITLE } from '@/constants/dashboard-list-copy'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { useDashboardServer } from '@/hooks/use-dashboard-server'

export function DashboardSettingsTeamList({ team }: DashboardSettingsTeamProps) {
  const ownsServer = useDashboardServer().data?.owner === true
  const filters = useDashboardTeamFilters()
  const everyone = team.members ?? []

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
