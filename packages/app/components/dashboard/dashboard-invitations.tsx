import {
  DASHBOARD_INVITATIONS_DECLINE_ACTION,
  DASHBOARD_INVITATIONS_DECLINE_LINE,
  DASHBOARD_INVITATIONS_DESCRIPTION,
  DASHBOARD_INVITATIONS_EMPTY_LINE,
  DASHBOARD_INVITATIONS_EMPTY_TITLE,
  DASHBOARD_INVITATIONS_LATER,
  DASHBOARD_INVITATIONS_OPEN,
  DASHBOARD_INVITATIONS_OTHER_ACCOUNT,
  DASHBOARD_INVITATIONS_SEEN,
  DASHBOARD_INVITATIONS_TITLE,
  dashboardInvitationsDeclineTitle,
  dashboardInvitationsHeading,
  dashboardInvitationsSignedInAs,
} from '@/constants/dashboard-invitations'
import { DashboardHydrateFallback } from '@/components/dashboard/dashboard-hydrate-fallback'
import { DashboardInvitationList } from '@/components/dashboard/dashboard-invitation-list'
import type { DashboardInvitationsProps } from '@/types/interfaces/dashboard-invitations'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { useDashboardInvitationAnswer } from '@/hooks/use-dashboard-invitation-answer'
import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import { DashboardSignedOut } from '@/components/dashboard/dashboard-signed-out'
import { useDashboardSignInAgain } from '@/hooks/use-dashboard-sign-in-again'
import { useDashboardInvitations } from '@/hooks/use-dashboard-invitations'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_GATE_UNAUTHORIZED } from '@/constants/dashboard-gate'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { DASHBOARD_HOME_PATH } from '@/constants/dashboard-gate'
import { EnvelopeSimple, SignOut } from '@phosphor-icons/react'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import { SiteOffline } from '@/components/site/site-offline'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { errorCode } from '@repo/client/lib/query-errors'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PageLink } from '@repo/ui/components/page-link'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { Button } from '@repo/ui/components/button'
import { useQuery } from '@tanstack/react-query'

export function DashboardInvitations({ onLater }: DashboardInvitationsProps) {
  const api = useDashboard()
  const waiting = useDashboardInvitations()
  const email = useQuery(api.account.get.queryOptions({})).data?.user?.email ?? ''
  const answer = useDashboardInvitationAnswer()
  const signInAgain = useDashboardSignInAgain()

  if (waiting.isPending) return <DashboardHydrateFallback />
  if (waiting.isError && errorCode(waiting.error) === DASHBOARD_GATE_UNAUTHORIZED) {
    return <DashboardSignedOut to={dashboardSignInPath(APP_PATHS.DASHBOARD_INVITATION)} />
  }
  if (!waiting.data) return <SiteOffline onRetry={() => void waiting.refetch()} />

  const { invitations } = waiting.data
  const none = invitations.length === 0

  return (
    <DashboardSignInFrame
      title={none ? DASHBOARD_INVITATIONS_TITLE() : dashboardInvitationsHeading(invitations.length)}
      description={none ? DASHBOARD_INVITATIONS_EMPTY_LINE() : DASHBOARD_INVITATIONS_DESCRIPTION()}
    >
      {none ? (
        <EmptySlot
          framed
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={EnvelopeSimple}
          title={DASHBOARD_INVITATIONS_EMPTY_TITLE()}
        />
      ) : (
        <>
          <DashboardInvitationList
            invitations={invitations}
            joining={answer.joining}
            busy={answer.busy}
            onJoin={answer.join}
            onDecline={answer.ask}
          />
          <p className="text-muted-foreground text-xs">{DASHBOARD_INVITATIONS_SEEN()}</p>
        </>
      )}
      <div className="flex flex-col gap-2 border-t pt-4">
        {onLater ? (
          <Button type="button" variant="outline" disabled={answer.busy} onClick={onLater}>
            {DASHBOARD_INVITATIONS_LATER()}
          </Button>
        ) : (
          <Button asChild variant="outline">
            <PageLink to={DASHBOARD_HOME_PATH} className="no-underline">
              {DASHBOARD_INVITATIONS_OPEN()}
            </PageLink>
          </Button>
        )}
        {email ? (
          <p className="text-muted-foreground text-support mt-2 wrap-anywhere">
            {dashboardInvitationsSignedInAs(email)}
          </p>
        ) : null}
        <Button
          type="button"
          variant="quiet"
          size="sm"
          className="-ml-3 self-start"
          disabled={answer.busy}
          onClick={() => {
            chooseWorkspace(null)
            signInAgain()
          }}
        >
          <SignOut />
          {DASHBOARD_INVITATIONS_OTHER_ACCOUNT()}
        </Button>
      </div>
      <DashboardRemoveDialog
        open={answer.declining !== null}
        onOpenChange={(open) => {
          if (!open) answer.ask(null)
        }}
        title={dashboardInvitationsDeclineTitle(answer.declining?.workspace ?? '')}
        description={DASHBOARD_INVITATIONS_DECLINE_LINE()}
        actionLabel={DASHBOARD_INVITATIONS_DECLINE_ACTION()}
        busy={answer.busy}
        onConfirm={answer.decline}
        data-demo="invitation-decline-confirm"
      />
    </DashboardSignInFrame>
  )
}
