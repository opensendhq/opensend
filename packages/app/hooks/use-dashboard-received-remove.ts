import {
  DASHBOARD_RECEIVED_NOT_REMOVED,
  DASHBOARD_RECEIVED_REMOVED,
  DASHBOARD_RECEIVED_REMOVED_DESCRIPTION,
} from '@/constants/dashboard-mail-copy'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardItemAction,
  DashboardItemActionProps,
} from '@/types/interfaces/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardReceivedRemove({
  onDone,
}: DashboardItemActionProps): DashboardItemAction {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const remove = useMutation(
    api.inbound.remove.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries(api.inbound.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success(DASHBOARD_RECEIVED_REMOVED(), {
          description: DASHBOARD_RECEIVED_REMOVED_DESCRIPTION(),
        })
        onDone()
      },
      onError: dashboardFailed(DASHBOARD_RECEIVED_NOT_REMOVED()),
    }),
  )
  return { run: (id) => remove.mutate({ id }), busy: remove.isPending }
}
