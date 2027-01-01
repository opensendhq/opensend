import {
  DASHBOARD_SETTINGS_ACTIONS_WIDTH,
  DASHBOARD_SETTINGS_INVITATION_ACTIONS_WIDTH,
  DASHBOARD_SETTINGS_INVITATION_COLUMNS,
  DASHBOARD_SETTINGS_INVITATION_DAYS,
  DASHBOARD_SETTINGS_INVITATION_LINK_ACTIONS_WIDTH,
  DASHBOARD_SETTINGS_INVITATION_LINK_COPIED,
  DASHBOARD_SETTINGS_INVITATION_LINK_LABEL,
  DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED,
  DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED_DESCRIPTION,
  DASHBOARD_SETTINGS_INVITATION_RENEWED,
  DASHBOARD_SETTINGS_INVITATIONS_DESCRIPTION,
  DASHBOARD_SETTINGS_INVITATIONS_LINK_DESCRIPTION,
  DASHBOARD_SETTINGS_MEMBER_COLUMNS,
  DASHBOARD_SETTINGS_ROLE_ORDER,
  DASHBOARD_SETTINGS_SEATS_UNKNOWN,
  dashboardInvitationLinkAt,
  dashboardInvitationLinkCopied,
  dashboardInvitationMade,
  dashboardInvitationRenewed,
} from '@/constants/dashboard-settings'
import {
  DASHBOARD_TEAM_FREE_LINE,
  DASHBOARD_TEAM_INVITE,
  DASHBOARD_TEAM_MEMBERS_TITLE,
  DASHBOARD_TEAM_SEARCH_LABEL,
  DASHBOARD_TEAM_SEARCH_PLACEHOLDER,
  DASHBOARD_TEAM_SEE_PLANS,
} from '@/constants/dashboard-list-copy'
import { DashboardSettingsTeamMemberActions } from '@/components/dashboard/dashboard-settings-team-member-actions'
import type {
  DashboardSettingsInvitation,
  DashboardSettingsMember,
} from '@/types/interfaces/dashboard-settings'
import { DashboardSettingsTeamInviteDialog } from '@/components/dashboard/dashboard-settings-team-invite-dialog'
import { DASHBOARD_MEMBER_STATUSES, DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_LIVE_MS, DASHBOARD_MEMBERS_LIMIT_ID } from '@/constants/dashboard-live'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import { PaperPlaneTilt, Prohibit, UserMinus, UserPlus } from '@phosphor-icons/react'
import type { DashboardAssignableRole } from '@repo/api/types/types/dashboard-sets'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-roles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { ConfirmDestructive } from '@repo/ui/components/confirm-destructive'
import { invitationRowOf, memberRowOf } from '@/lib/dashboard-member-rows'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboardSearch } from '@/hooks/use-dashboard-search'
import { SearchField } from '@repo/ui/components/search-field'
import { CopyButton } from '@repo/ui/components/copy-button'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardManages } from '@/lib/dashboard-plan-state'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { toast } from '@repo/ui/lib/toast'
import { Link } from 'react-router'
import { useState } from 'react'

export function DashboardSettingsTeam() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace()
  const server = useDashboardServer().data
  const ownsServer = server?.owner === true
  const { query, setQuery, search } = useDashboardSearch()
  const [inviting, setInviting] = useState(false)
  const [leaving, setLeaving] = useState<DashboardSettingsMember | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [revoking, setRevoking] = useState<DashboardSettingsInvitation | null>(null)
  const list = useQuery(
    api.members.list.queryOptions(
      { limit: DASHBOARD_LIST_LIMIT },
      { refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries(api.members.pathFilter()),
      queryClient.invalidateQueries(api.workspace.pathFilter()),
    ])

  const manages = workspace.data ? dashboardManages(workspace.data) : false
  const viewer = workspace.data?.viewer.email ?? ''
  const people = list.data?.data ?? []
  const members = people
    .filter((person) => person.status === DASHBOARD_MEMBER_STATUSES.ACTIVE)
    .map((person) => memberRowOf(person, viewer))
  const invitations = people
    .filter((person) => person.status === DASHBOARD_MEMBER_STATUSES.INVITED)
    .map(invitationRowOf)
  const seats = workspace.data?.limits.find((limit) => limit.id === DASHBOARD_MEMBERS_LIMIT_ID)
  const alone = workspace.data?.plan.id === DASHBOARD_PLAN_IDS.FREE
  const held = workspace.data?.plan.onHold ?? null
  const full = seats !== undefined && seats.used >= seats.limit

  const needle = (search ?? '').toLowerCase()
  const shown = members.filter(
    (member) =>
      member.name.toLowerCase().includes(needle) || member.email.toLowerCase().includes(needle),
  )

  const update = useMutation(
    api.members.update.mutationOptions({
      onError: (error, { resend: again }) =>
        dashboardFailed(
          again
            ? m['dashboard.settingsTeam.invitationNotSent']()
            : m['dashboard.settingsTeam.teamNotChanged'](),
        )(error),
    }),
  )
  const invite = useMutation(
    api.members.invite.mutationOptions({
      onSuccess: (member) => {
        void refresh()
        setInviting(false)
        if (member.invitationUrl) {
          toast.success(m['dashboard.settingsTeam.invitationMade'](), {
            description: dashboardInvitationMade(member.email, DASHBOARD_SETTINGS_INVITATION_DAYS),
          })
          return
        }
        if (server?.selfHosted) {
          toast.success(m['dashboard.settingsTeam.invitationMade'](), {
            description: dashboardInvitationLinkAt(
              member.email,
              DASHBOARD_SETTINGS_INVITATION_DAYS,
            ),
          })
          return
        }
        toast.success(m['dashboard.settingsTeam.invitationSent'](), {
          description: m['dashboard.settingsTeam.hasDaysToAccept']({
            email: member.email,
            settingsInvitationDays: DASHBOARD_SETTINGS_INVITATION_DAYS,
          }),
        })
      },
      onError: dashboardFailed(m['dashboard.settingsTeam.invitationNotSent']()),
    }),
  )
  const remove = useMutation(
    api.members.remove.mutationOptions({
      onError: dashboardFailed(m['dashboard.settingsTeam.teamNotChanged2']()),
    }),
  )

  const changeRole = (member: DashboardSettingsMember, role: DashboardAssignableRole) => {
    if (member.role === role) return
    update.mutate(
      { id: member.id, role },
      {
        onSuccess: () => {
          void refresh()
          toast.success(m['dashboard.settingsTeam.roleChanged'](), {
            description: m['dashboard.settingsTeam.nowHasTheRole']({
              name: member.name,
              label: DASHBOARD_SETTINGS_ROLE_DETAILS[role].label(),
            }),
          })
        },
      },
    )
  }

  const askToRemove = (member: DashboardSettingsMember) => {
    setLeaving(member)
    setConfirming(true)
  }

  const removeMember = () => {
    if (!leaving) return
    remove.mutate(
      { id: leaving.id },
      {
        onSuccess: () => {
          void refresh()
          setConfirming(false)
          toast.success(m['dashboard.settingsTeam.memberRemoved'](), {
            description: m['dashboard.settingsTeam.canNoLongerOpen']({ name: leaving.name }),
          })
        },
      },
    )
  }

  const resend = (invitation: DashboardSettingsInvitation) => {
    update.mutate(
      { id: invitation.id, resend: true },
      {
        onSuccess: (member) => {
          void refresh()
          if (member.invitationUrl) {
            toast.success(DASHBOARD_SETTINGS_INVITATION_RENEWED(), {
              description: dashboardInvitationRenewed(invitation.email),
            })
            return
          }
          if (server?.selfHosted) {
            toast.success(DASHBOARD_SETTINGS_INVITATION_RENEWED(), {
              description: dashboardInvitationLinkAt(
                invitation.email,
                DASHBOARD_SETTINGS_INVITATION_DAYS,
              ),
            })
            return
          }
          toast.success(m['dashboard.settingsTeam.invitationSentAgain'](), {
            description: m['dashboard.settingsTeam.hasMoreDaysTo']({
              email: invitation.email,
              settingsInvitationDays: DASHBOARD_SETTINGS_INVITATION_DAYS,
            }),
          })
        },
      },
    )
  }

  const linked = invitations.some((invitation) => invitation.link !== null)

  const copied = (invitation: DashboardSettingsInvitation, ok: boolean) => {
    if (ok) {
      toast.success(DASHBOARD_SETTINGS_INVITATION_LINK_COPIED(), {
        description: dashboardInvitationLinkCopied(invitation.email, invitation.expires),
      })
      return
    }
    toast.error(DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED(), {
      description: DASHBOARD_SETTINGS_INVITATION_LINK_NOT_COPIED_DESCRIPTION(),
    })
  }

  const revoke = (invitation: DashboardSettingsInvitation) => {
    remove.mutate(
      { id: invitation.id },
      {
        onSuccess: () => {
          void refresh()
          setRevoking(null)
          toast.success(m['dashboard.settingsTeam.invitationRevoked'](), {
            description: m['dashboard.settingsTeam.theLinkSentTo']({ email: invitation.email }),
          })
        },
      },
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <SectionHeading
          title={DASHBOARD_TEAM_MEMBERS_TITLE()}
          description={
            held ? (
              m['dashboard.settingsTeam.planOnHold']({ name: held.name })
            ) : alone ? (
              DASHBOARD_TEAM_FREE_LINE()
            ) : seats ? (
              <AnimatedNumber
                value={m['dashboard.settingsTeam.ofTheSeatsOn']({
                  used: seats.used,
                  limit: seats.limit,
                })}
              />
            ) : (
              DASHBOARD_SETTINGS_SEATS_UNKNOWN()
            )
          }
          action={
            !manages ? undefined : alone ? (
              <Button asChild variant="outline">
                <Link
                  to={dashboardSettingsPath(DASHBOARD_SETTINGS_TAB_IDS.BILLING)}
                  className="no-underline"
                >
                  {held ? m['dashboard.settingsUsage.managePlan']() : DASHBOARD_TEAM_SEE_PLANS()}
                </Link>
              </Button>
            ) : (
              <Button
                type="button"
                data-demo="invite"
                disabled={full}
                onClick={() => setInviting(true)}
              >
                <UserPlus />
                {DASHBOARD_TEAM_INVITE()}
              </Button>
            )
          }
        />
        <SearchField
          value={query}
          onChange={setQuery}
          shortcut={false}
          aria-label={DASHBOARD_TEAM_SEARCH_LABEL()}
          placeholder={DASHBOARD_TEAM_SEARCH_PLACEHOLDER()}
          className="mb-3 w-full sm:w-72"
        />
        <DataTable
          items={list.data ? shown : undefined}
          columns={[
            ...DASHBOARD_SETTINGS_MEMBER_COLUMNS(),
            {
              id: 'actions',
              header: '',
              headerLabel: m['dashboard.settingsTeam.actions'](),
              kind: DATA_CELL_KINDS.ACTIONS,
              width: DASHBOARD_SETTINGS_ACTIONS_WIDTH,
              cell: (row) =>
                manages ? (
                  <DashboardSettingsTeamMemberActions
                    member={row}
                    onRole={changeRole}
                    onRemove={askToRemove}
                  />
                ) : null,
            },
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={{
            tone: 'search',
            title: m['dashboard.settingsTeam.nobodyMatchesThatSearch'](),
            description: m['dashboard.settingsTeam.tryAShorterWord'](),
          }}
        />
      </div>
      <div>
        <SectionHeading
          title={m['dashboard.settingsTeam.pendingInvitations']()}
          description={
            linked
              ? DASHBOARD_SETTINGS_INVITATIONS_LINK_DESCRIPTION()
              : DASHBOARD_SETTINGS_INVITATIONS_DESCRIPTION()
          }
        />
        <DataTable
          items={list.data ? invitations : undefined}
          columns={[
            ...DASHBOARD_SETTINGS_INVITATION_COLUMNS(),
            {
              id: 'actions',
              header: '',
              headerLabel: m['dashboard.settingsTeam.actions2'](),
              kind: DATA_CELL_KINDS.CONTROL,
              width: linked
                ? DASHBOARD_SETTINGS_INVITATION_LINK_ACTIONS_WIDTH
                : DASHBOARD_SETTINGS_INVITATION_ACTIONS_WIDTH,
              cell: (row) => (
                <>
                  {row.link ? (
                    <CopyButton
                      value={row.link}
                      label={DASHBOARD_SETTINGS_INVITATION_LINK_LABEL()}
                      variant="outline"
                      reveal={false}
                      onCopied={(ok) => copied(row, ok)}
                    />
                  ) : null}
                  {manages ? (
                    <DashboardRowMenu
                      label={m['dashboard.settingsTeam.actionsForInvitation']({ email: row.email })}
                      actions={[
                        {
                          id: 'resend',
                          label: m['dashboard.settingsTeam.resend'](),
                          icon: PaperPlaneTilt,
                          onSelect: () => resend(row),
                        },
                        {
                          id: 'revoke',
                          label: m['dashboard.settingsTeam.revoke'](),
                          icon: Prohibit,
                          destructive: true,
                          onSelect: () => setRevoking(row),
                        },
                      ]}
                    />
                  ) : null}
                </>
              ),
            },
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={{
            title: m['dashboard.settingsTeam.noPendingInvitations'](),
            description: m['dashboard.settingsTeam.invitedPeopleWaitHere'](),
            ...(!manages || alone || full
              ? {}
              : {
                  action: {
                    label: m['dashboard.settingsTeam.inviteSomeone'](),
                    onClick: () => setInviting(true),
                  },
                }),
          }}
        />
      </div>
      <SettingsSection
        title={m['dashboard.settingsTeam.roles']()}
        description={m['dashboard.settingsTeam.whatEachRoleMay']()}
        className="mb-0"
      >
        {DASHBOARD_SETTINGS_ROLE_ORDER.map((role) => {
          const count = members.filter((member) => member.role === role).length
          return (
            <SettingsRow
              key={role}
              label={DASHBOARD_SETTINGS_ROLE_DETAILS[role].label()}
              icon={DASHBOARD_SETTINGS_ROLE_DETAILS[role].icon}
              value={DASHBOARD_SETTINGS_ROLE_DETAILS[role].summary()}
              badge={
                <Badge variant="neutral">
                  {count === 1
                    ? m['dashboard.settingsTeam.person']({ count })
                    : m['dashboard.settingsTeam.people']({ count })}
                </Badge>
              }
            />
          )
        })}
      </SettingsSection>
      <DashboardSettingsTeamInviteDialog
        linked={ownsServer}
        open={inviting}
        onOpenChange={setInviting}
        members={members.map((member) => member.email)}
        invited={invitations.map((invitation) => invitation.email)}
        busy={invite.isPending}
        onInvite={(email, role) => invite.mutate({ email, role })}
      />
      <ConfirmDestructive
        open={confirming}
        onOpenChange={setConfirming}
        frameTitle={m['dashboard.settingsTeam.team']()}
        title={m['dashboard.settingsTeam.remove']({
          value: leaving ? leaving.name : m['dashboard.settingsTeam.thisMember'](),
        })}
        description={m['dashboard.settingsTeam.theyLoseAccessTo']()}
        actionLabel={m['dashboard.settingsTeam.removeMember']()}
        actionIcon={UserMinus}
        onConfirm={removeMember}
      />
      <ConfirmDestructive
        open={revoking !== null}
        onOpenChange={(open) => {
          if (!open) setRevoking(null)
        }}
        frameTitle={m['dashboard.settingsTeam.team']()}
        title={m['dashboard.settingsTeam.revokeThisInvitation']({ email: revoking?.email ?? '' })}
        description={m['dashboard.settingsTeam.revokeInvitationDescription']()}
        actionLabel={m['dashboard.settingsTeam.revokeInvitation']()}
        actionIcon={Prohibit}
        busy={remove.isPending}
        onConfirm={() => {
          if (revoking) revoke(revoking)
        }}
      />
    </div>
  )
}
