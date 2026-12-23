import {
  DASHBOARD_INVITATIONS_DECLINED_TITLE,
  DASHBOARD_INVITATIONS_JOINED_LINE,
  DASHBOARD_INVITATIONS_NOT_DECLINED,
  DASHBOARD_INVITATIONS_NOT_JOINED,
  dashboardInvitationsDeclinedLine,
  dashboardInvitationsJoinedTitle,
} from '@/constants/dashboard-invitations'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardInvitationAnswer } from '@/types/interfaces/dashboard-invitations'
import type { DashboardApiInvitation } from '@/types/types/dashboard-api'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'

export function useDashboardInvitationAnswer(): DashboardInvitationAnswer {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [declining, setDeclining] = useState<DashboardApiInvitation | null>(null)

  const failed = (title: string) => (error: unknown) => {
    setDeclining(null)
    void queryClient.invalidateQueries(api.account.inspect.pathFilter())
    dashboardFailed(title)(error)
  }

  const join = useMutation(
    api.account.join.mutationOptions({
      onSuccess: (workspace) => {
        chooseWorkspace(workspace.id)
        void navigate(APP_PATHS.DASHBOARD)
        void queryClient.resetQueries()
        toast.success(dashboardInvitationsJoinedTitle(workspace.name), {
          description: DASHBOARD_INVITATIONS_JOINED_LINE(),
        })
      },
      onError: failed(DASHBOARD_INVITATIONS_NOT_JOINED()),
    }),
  )

  const decline = useMutation(
    api.account.decline.mutationOptions({
      onSuccess: (left) => {
        queryClient.setQueryData(api.account.inspect.queryKey({}), left)
        toast.success(DASHBOARD_INVITATIONS_DECLINED_TITLE(), {
          description: dashboardInvitationsDeclinedLine(declining?.workspace ?? ''),
        })
        setDeclining(null)
      },
      onError: failed(DASHBOARD_INVITATIONS_NOT_DECLINED()),
    }),
  )

  const busy = join.isPending || decline.isPending

  return {
    joining: join.isPending ? join.variables.id : null,
    declining,
    busy,
    join: ({ id }) => {
      if (!busy) join.mutate({ id })
    },
    ask: (invitation) => {
      if (!busy) setDeclining(invitation)
    },
    decline: () => {
      if (declining && !busy) decline.mutate({ id: declining.id })
    },
  }
}
