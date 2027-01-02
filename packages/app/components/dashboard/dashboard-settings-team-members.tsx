import {
  DASHBOARD_SETTINGS_ACTIONS_WIDTH,
  DASHBOARD_SETTINGS_INVITATION_LINK_ACTIONS_WIDTH,
  DASHBOARD_SETTINGS_MEMBER_COLUMNS,
} from '@/constants/dashboard-settings'
import { DashboardSettingsTeamInvitationActions } from '@/components/dashboard/dashboard-settings-team-invitation-actions'
import { DashboardSettingsTeamMemberActions } from '@/components/dashboard/dashboard-settings-team-member-actions'
import type {
  DashboardSettingsMember,
  DashboardSettingsTeamMembersProps,
} from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_TEAM_FRAME_TITLE, DASHBOARD_TEAM_FREE_LINE } from '@/constants/dashboard-list-copy'
import { ConfirmDestructive } from '@repo/ui/components/confirm-destructive'
import { DASHBOARD_TEAM_NO_MATCH } from '@/constants/dashboard-team'
import { Info, Prohibit, UserMinus, Warning } from '@phosphor-icons/react'
import { useRetained } from '@repo/ui/hooks/use-retained'
import { DataTable } from '@repo/ui/components/data-table'
import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'
import { Notice } from '@repo/ui/components/notice'
import { useState } from 'react'

export function DashboardSettingsTeamMembers({ team, matches }: DashboardSettingsTeamMembersProps) {
  const [leaving, setLeaving] = useState<DashboardSettingsMember | null>(null)
  const named = useRetained(leaving)
  const revoking = Boolean(named?.invitation)
  const linked = team.members?.some((member) => member.invitation?.link) === true

  return (
    <div className="grid gap-4">
      {team.held ? (
        <Notice tone="warn" icon={Warning}>
          {m['dashboard.settingsTeam.planOnHold']({ name: team.held })}
        </Notice>
      ) : team.alone ? (
        <Notice icon={Info}>{DASHBOARD_TEAM_FREE_LINE()}</Notice>
      ) : null}
      <DataTable
        items={team.members?.filter(matches)}
        columns={[
          ...DASHBOARD_SETTINGS_MEMBER_COLUMNS(),
          {
            id: 'actions',
            header: '',
            headerLabel: m['dashboard.settingsTeam.actions'](),
            kind: linked ? DATA_CELL_KINDS.CONTROL : DATA_CELL_KINDS.ACTIONS,
            width: linked
              ? DASHBOARD_SETTINGS_INVITATION_LINK_ACTIONS_WIDTH
              : DASHBOARD_SETTINGS_ACTIONS_WIDTH,
            cell: (row) =>
              row.invitation ? (
                <DashboardSettingsTeamInvitationActions
                  member={row}
                  invitation={row.invitation}
                  manages={team.manages}
                  onResend={team.resend}
                  onRevoke={setLeaving}
                />
              ) : team.manages ? (
                <DashboardSettingsTeamMemberActions
                  member={row}
                  onRole={team.changeRole}
                  onRemove={setLeaving}
                />
              ) : null,
          },
        ]}
        itemKey={(row) => row.id}
        isLoading={team.loading}
        isError={team.failed}
        onRetry={team.retry}
        empty={DASHBOARD_TEAM_NO_MATCH()}
      />
      <ConfirmDestructive
        open={leaving !== null}
        onOpenChange={(open) => {
          if (!open) setLeaving(null)
        }}
        frameTitle={DASHBOARD_TEAM_FRAME_TITLE()}
        title={
          revoking
            ? m['dashboard.settingsTeam.revokeThisInvitation']({ email: named?.email ?? '' })
            : m['dashboard.settingsTeam.remove']({
                value: named?.name ?? m['dashboard.settingsTeam.thisMember'](),
              })
        }
        description={
          revoking
            ? m['dashboard.settingsTeam.revokeInvitationDescription']()
            : m['dashboard.settingsTeam.theyLoseAccessTo']()
        }
        actionLabel={
          revoking
            ? m['dashboard.settingsTeam.revokeInvitation']()
            : m['dashboard.settingsTeam.removeMember']()
        }
        actionIcon={revoking ? Prohibit : UserMinus}
        busy={team.removing}
        onConfirm={() => {
          if (leaving) team.remove(leaving, () => setLeaving(null))
        }}
      />
    </div>
  )
}
