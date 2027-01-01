import {
  DASHBOARD_BROADCAST_DELETED_DETAIL,
  DASHBOARD_BROADCAST_DELETED_TITLE,
  DASHBOARD_BROADCAST_DELETE_ACTION,
  DASHBOARD_BROADCAST_DELETE_DESCRIPTION,
  DASHBOARD_BROADCAST_DELETE_FAILED_TITLE,
  DASHBOARD_BROADCAST_DUPLICATED_DETAIL,
  DASHBOARD_BROADCAST_DUPLICATED_TITLE,
  DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE,
  DASHBOARD_BROADCAST_REPORT_DESCRIPTION,
  DASHBOARD_BROADCAST_REPORT_EYEBROW,
  DASHBOARD_STUDIO_DELETE,
  DASHBOARD_STUDIO_DUPLICATE,
  broadcastDeleteTitle,
} from '@/constants/dashboard-studio'
import { DashboardBroadcastWaiting } from '@/components/dashboard/dashboard-broadcast-waiting'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import { useDashboardBroadcastRefuser } from '@/hooks/use-dashboard-broadcast-refuser'
import { DashboardBroadcastsOff } from '@/components/dashboard/dashboard-broadcasts-off'
import { dashboardBroadcastLook } from '@/constants/dashboard-broadcast-lists'
import type { DashboardBroadcastReportProps } from '@/types/interfaces/dashboard-studio'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardMessageTabs } from '@/components/dashboard/dashboard-message-tabs'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { useDashboardUntracked } from '@/hooks/use-dashboard-untracked'
import { DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import { broadcastDetailsOf, broadcastWaits } from '@/lib/dashboard-broadcast-rows'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { PropertyList } from '@repo/ui/components/property-list'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { Copy, Trash } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useState } from 'react'

export function DashboardBroadcastReport({ broadcast }: DashboardBroadcastReportProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [removing, setRemoving] = useState(false)
  const untracked = useDashboardUntracked()
  const id = broadcast.id
  const refuser = useDashboardBroadcastRefuser()
  const { pausedDetail, pausedReason, status } = broadcast
  const look = dashboardBroadcastLook(status, pausedReason)
  const refresh = () => {
    void queryClient.invalidateQueries(api.broadcasts.pathFilter())
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }
  const duplicate = useMutation(
    api.broadcasts.duplicate.mutationOptions({
      onSuccess: (copy) => {
        refresh()
        toast.success(DASHBOARD_BROADCAST_DUPLICATED_TITLE(), {
          description: DASHBOARD_BROADCAST_DUPLICATED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.BROADCAST, copy.id), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE()),
    }),
  )
  const remove = useMutation(
    api.broadcasts.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(DASHBOARD_BROADCAST_DELETED_TITLE(), {
          description: DASHBOARD_BROADCAST_DELETED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.BROADCASTS), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_DELETE_FAILED_TITLE()),
    }),
  )

  return (
    <ShellPage
      eyebrow={DASHBOARD_BROADCAST_REPORT_EYEBROW()}
      description={DASHBOARD_BROADCAST_REPORT_DESCRIPTION()}
      title={
        <span className="flex flex-wrap items-center gap-3">
          {broadcast.name}
          <Badge variant={look.badge}>{look.label}</Badge>
        </span>
      }
      actions={
        <>
          <Button
            size="sm"
            variant="outline"
            data-demo="duplicate-broadcast"
            disabled={duplicate.isPending}
            onClick={() => duplicate.mutate({ id })}
          >
            <Copy />
            {DASHBOARD_STUDIO_DUPLICATE()}
          </Button>
          <Button
            size="sm"
            variant="outline"
            data-demo="delete-broadcast"
            disabled={remove.isPending}
            onClick={() => setRemoving(true)}
          >
            <Trash />
            {DASHBOARD_STUDIO_DELETE()}
          </Button>
        </>
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        {refuser !== null && status === DASHBOARD_BROADCAST_STATUSES.SENDING ? (
          <DashboardBroadcastsOff name={refuser} />
        ) : null}
        {pausedReason && broadcastWaits(broadcast, refuser) ? (
          <DashboardBroadcastWaiting reason={pausedReason} detail={pausedDetail} />
        ) : null}
        <div className="bg-card rounded-surface border p-6">
          <PropertyList items={broadcastDetailsOf(broadcast, untracked !== null)} />
        </div>
        <DashboardMessageTabs
          subject={broadcast.subject}
          html={broadcast.html}
          text={broadcast.text}
          source={broadcast}
        />
      </div>
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={broadcastDeleteTitle(broadcast.name)}
        description={DASHBOARD_BROADCAST_DELETE_DESCRIPTION()}
        actionLabel={DASHBOARD_BROADCAST_DELETE_ACTION()}
        busy={remove.isPending}
        onConfirm={() => remove.mutate({ id })}
      />
    </ShellPage>
  )
}
