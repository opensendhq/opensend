import {
  DASHBOARD_SETTINGS_INVITATION_LINK_COPIED,
  DASHBOARD_SETTINGS_INVITATION_LINK_LABEL,
  DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED,
  DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED_DESCRIPTION,
  dashboardInvitationLinkCopied,
} from '@/constants/dashboard-settings'
import type { DashboardSettingsTeamInvitationActionsProps } from '@/types/interfaces/dashboard-settings'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { PaperPlaneTilt, Prohibit } from '@phosphor-icons/react'
import { CopyButton } from '@repo/ui/components/copy-button'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'

export function DashboardSettingsTeamInvitationActions({
  member,
  invitation,
  manages,
  onResend,
  onRevoke,
}: DashboardSettingsTeamInvitationActionsProps) {
  const { email } = member

  const copied = (ok: boolean) => {
    if (ok) {
      toast.success(DASHBOARD_SETTINGS_INVITATION_LINK_COPIED(), {
        description: dashboardInvitationLinkCopied(email, invitation.expires),
      })
      return
    }
    toast.error(DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED(), {
      description: DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED_DESCRIPTION(),
    })
  }

  return (
    <>
      {invitation.link ? (
        <CopyButton
          value={invitation.link}
          label={DASHBOARD_SETTINGS_INVITATION_LINK_LABEL()}
          variant="outline"
          reveal={false}
          onCopied={copied}
        />
      ) : null}
      {manages ? (
        <DashboardRowMenu
          label={m['dashboard.settingsTeam.actionsForInvitation']({ email })}
          actions={[
            {
              id: 'resend',
              label: m['dashboard.settingsTeam.resend'](),
              icon: PaperPlaneTilt,
              onSelect: () => onResend(member),
            },
            {
              id: 'revoke',
              label: m['dashboard.settingsTeam.revoke'](),
              icon: Prohibit,
              destructive: true,
              onSelect: () => onRevoke(member),
            },
          ]}
        />
      ) : null}
    </>
  )
}
