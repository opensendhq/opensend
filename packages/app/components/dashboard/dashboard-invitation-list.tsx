import {
  DASHBOARD_INVITATIONS_DECLINE,
  DASHBOARD_INVITATIONS_JOIN,
  dashboardInvitationsDeclineNamed,
  dashboardInvitationsFrom,
  dashboardInvitationsJoinNamed,
  dashboardInvitationsUntil,
} from '@/constants/dashboard-invitations'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-settings'
import { dashboardDay } from '@/lib/dashboard-format'
import type { DashboardInvitationListProps } from '@/types/interfaces/dashboard-invitations'
import { Button } from '@repo/ui/components/button'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SETTINGS_CARD_CLASS } from '@repo/ui/constants/settings'
import { ENTITY_KINDS } from '@repo/ui/constants/ui'

export function DashboardInvitationList({
  invitations,
  joining,
  busy,
  onJoin,
  onDecline,
}: DashboardInvitationListProps) {
  return (
    <div className={SETTINGS_CARD_CLASS}>
      {invitations.map((invitation) => (
        <SettingsRow
          key={invitation.id}
          label={
            <span className="flex min-w-0 items-center gap-2.5">
              <EntityAvatar
                id={invitation.id}
                src={invitation.image}
                name={invitation.workspace}
                kind={ENTITY_KINDS.ORG}
                square
                className="size-7 rounded-md"
              />
              <span className="min-w-0 wrap-anywhere">{invitation.workspace}</span>
            </span>
          }
          value={dashboardInvitationsFrom(
            invitation.invitedBy,
            DASHBOARD_SETTINGS_ROLE_DETAILS[invitation.role].label(),
          )}
          hint={
            invitation.expiresAt
              ? dashboardInvitationsUntil(dashboardDay(invitation.expiresAt))
              : undefined
          }
          childrenClassName="mt-3 flex flex-wrap gap-2"
        >
          <Button
            type="button"
            size="sm"
            data-demo="invitation-join"
            aria-label={dashboardInvitationsJoinNamed(invitation.workspace)}
            disabled={busy}
            isLoading={joining === invitation.id}
            onClick={() => onJoin(invitation)}
          >
            {DASHBOARD_INVITATIONS_JOIN()}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-demo="invitation-decline"
            aria-label={dashboardInvitationsDeclineNamed(invitation.workspace)}
            disabled={busy}
            onClick={() => onDecline(invitation)}
          >
            {DASHBOARD_INVITATIONS_DECLINE()}
          </Button>
        </SettingsRow>
      ))}
    </div>
  )
}
