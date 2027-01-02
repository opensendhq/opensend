import {
  DASHBOARD_SETTINGS_INVITATION_DAYS,
  DASHBOARD_SETTINGS_INVITATION_RENEWED,
  dashboardInvitationLinkAt,
  dashboardInvitationMade,
  dashboardInvitationRenewed,
} from '@/constants/dashboard-settings'
import { DASHBOARD_LIVE_MS, DASHBOARD_MEMBERS_LIMIT_ID } from '@/constants/dashboard-live'
import type {
  DashboardSettingsMember,
  DashboardTeamState,
} from '@/types/interfaces/dashboard-settings'
import type { DashboardAssignableRole } from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-roles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { dashboardManages } from '@/lib/dashboard-plan-state'
import { memberRowOf } from '@/lib/dashboard-member-rows'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function useDashboardTeam(): DashboardTeamState {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace().data
  const selfHosted = useDashboardServer().data?.selfHosted === true
  const [inviting, setInviting] = useState(false)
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
  const seats = workspace?.limits.find((limit) => limit.id === DASHBOARD_MEMBERS_LIMIT_ID)
  const alone = workspace?.plan.id === DASHBOARD_PLAN_IDS.FREE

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
        if (selfHosted) {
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

  const resend = ({ id, email }: DashboardSettingsMember) => {
    update.mutate(
      { id, resend: true },
      {
        onSuccess: (member) => {
          void refresh()
          if (member.invitationUrl) {
            toast.success(DASHBOARD_SETTINGS_INVITATION_RENEWED(), {
              description: dashboardInvitationRenewed(email),
            })
            return
          }
          if (selfHosted) {
            toast.success(DASHBOARD_SETTINGS_INVITATION_RENEWED(), {
              description: dashboardInvitationLinkAt(email, DASHBOARD_SETTINGS_INVITATION_DAYS),
            })
            return
          }
          toast.success(m['dashboard.settingsTeam.invitationSentAgain'](), {
            description: m['dashboard.settingsTeam.hasMoreDaysTo']({
              email,
              settingsInvitationDays: DASHBOARD_SETTINGS_INVITATION_DAYS,
            }),
          })
        },
      },
    )
  }

  const removeOne = (member: DashboardSettingsMember, done: () => void) => {
    remove.mutate(
      { id: member.id },
      {
        onSuccess: () => {
          void refresh()
          done()
          if (member.invitation) {
            toast.success(m['dashboard.settingsTeam.invitationRevoked'](), {
              description: m['dashboard.settingsTeam.theLinkSentTo']({ email: member.email }),
            })
            return
          }
          toast.success(m['dashboard.settingsTeam.memberRemoved'](), {
            description: m['dashboard.settingsTeam.canNoLongerOpen']({ name: member.name }),
          })
        },
      },
    )
  }

  return {
    members: list.data?.data.map((member) =>
      memberRowOf(member, workspace?.viewer.email ?? '', list.dataUpdatedAt),
    ),
    loading: list.isPending,
    failed: list.isError,
    retry: () => void list.refetch(),
    manages: workspace ? dashboardManages(workspace) : false,
    alone,
    full: seats !== undefined && seats.used >= seats.limit,
    held: workspace?.plan.onHold?.name ?? null,
    seats:
      seats && !alone
        ? m['dashboard.settingsTeam.ofTheSeatsOn']({ used: seats.used, limit: seats.limit })
        : null,
    inviting,
    setInviting,
    sending: invite.isPending,
    invite: (email, role) => invite.mutate({ email, role }),
    changeRole,
    resend,
    removing: remove.isPending,
    remove: removeOne,
  }
}
