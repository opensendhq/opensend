import {
  DASHBOARD_PLAN_GATE_POLL_MS,
  DASHBOARD_WORKSPACE_ARRIVING_LEFT_MS,
  DASHBOARD_WORKSPACE_CREATED_TITLE,
  dashboardWorkspaceCreatedLine,
  dashboardWorkspaceReadyLine,
} from '@/constants/dashboard-workspace-switch'
import type {
  DashboardArrivingWorkspace,
  DashboardLeftWorkspace,
} from '@/types/interfaces/dashboard-workspace'
import {
  DASHBOARD_WORKSPACE_PAID_PARAM,
  DASHBOARD_WORKSPACE_PARAM,
} from '@repo/api/constants/dashboard'
import { chooseWorkspace, chosenWorkspace } from '@repo/client/lib/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { askForNewWorkspace } from '@/lib/dashboard-workspace-change'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { useEffect, useState } from 'react'
import { toast } from '@repo/ui/lib/toast'

export function useDashboardArrivingWorkspace(): DashboardArrivingWorkspace {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const [left, setLeft] = useState<DashboardLeftWorkspace | null>(null)
  const asked = params.get(DASHBOARD_WORKSPACE_PARAM)
  const paid = params.has(DASHBOARD_WORKSPACE_PAID_PARAM)
  const account = useQuery(
    api.account.get.queryOptions(
      {},
      {
        enabled: asked !== null || left !== null,
        refetchInterval: (query) => {
          const listed = query.state.data?.workspaces ?? []
          const missing = (id: string) => !listed.some((entry) => entry.id === id)
          if (asked !== null && paid && missing(asked)) return DASHBOARD_PLAN_GATE_POLL_MS
          const watched =
            left !== null && missing(left.id) && query.state.dataUpdatedAt < left.until
          return watched ? DASHBOARD_PLAN_GATE_POLL_MS : false
        },
      },
    ),
  ).data
  const loaded = account !== undefined
  const nameOf = (id: string | null): string | undefined =>
    id === null ? undefined : account?.workspaces.find((entry) => entry.id === id)?.name
  const askedName = nameOf(asked)
  const leftId = left?.id ?? null
  const leftName = nameOf(leftId)
  const leftArrived = leftName !== undefined

  const clear = () => {
    setParams(
      (current) => {
        const kept = new URLSearchParams(current)
        kept.delete(DASHBOARD_WORKSPACE_PARAM)
        kept.delete(DASHBOARD_WORKSPACE_PAID_PARAM)
        return kept
      },
      { replace: true },
    )
  }

  useEffect(() => {
    if (asked === null || !loaded) return
    if (askedName === undefined) {
      if (!paid) clear()
      return
    }
    if (chosenWorkspace() !== asked) {
      chooseWorkspace(asked)
      askForNewWorkspace(queryClient)
    }
    clear()
    if (paid) {
      toast.success(DASHBOARD_WORKSPACE_CREATED_TITLE(), {
        description: dashboardWorkspaceCreatedLine(askedName),
      })
    }
  }, [asked, askedName, paid, loaded])

  useEffect(() => {
    if (leftName === undefined) return
    toast.success(DASHBOARD_WORKSPACE_CREATED_TITLE(), {
      description: dashboardWorkspaceReadyLine(leftName),
    })
  }, [leftId, leftArrived])

  return {
    waiting: asked !== null && paid && askedName === undefined,
    dismiss: () => {
      if (asked !== null && paid) {
        setLeft({ id: asked, until: Date.now() + DASHBOARD_WORKSPACE_ARRIVING_LEFT_MS })
      }
      clear()
    },
  }
}
