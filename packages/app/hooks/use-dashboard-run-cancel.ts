import {
  DASHBOARD_EDITOR_RUN_CANCEL_FAILED_TITLE,
  DASHBOARD_EDITOR_RUN_CANCELED_TITLE,
  editorRunCanceledDetail,
} from '@/constants/dashboard-automation-editor-copy'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardItemAction,
  DashboardRunCancelProps,
} from '@/types/interfaces/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardRunCancel({
  automationId,
  onDone,
}: DashboardRunCancelProps): DashboardItemAction {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const cancel = useMutation(
    api.runs.cancel.mutationOptions({
      onSuccess: (answer) => {
        queryClient.setQueryData(api.runs.get.queryKey({ automationId, id: answer.id }), answer)
        void queryClient.invalidateQueries(api.runs.list.queryFilter({ automationId }))
        void queryClient.invalidateQueries(api.automations.get.queryFilter({ id: automationId }))
        toast.success(DASHBOARD_EDITOR_RUN_CANCELED_TITLE(), {
          description: editorRunCanceledDetail(answer.email),
        })
        onDone()
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_RUN_CANCEL_FAILED_TITLE()),
    }),
  )
  return { run: (id) => cancel.mutate({ automationId, id }), busy: cancel.isPending }
}
