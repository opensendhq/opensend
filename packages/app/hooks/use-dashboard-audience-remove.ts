import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardItemAction,
  DashboardItemActionProps,
} from '@/types/interfaces/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardAudienceRemove({
  onDone,
}: DashboardItemActionProps): DashboardItemAction {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const remove = useMutation(
    api.audiences.remove.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries(api.audiences.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success(m['dashboard.audienceList.audienceDeleted'](), {
          description: m['dashboard.audienceList.itsContactsStayIn'](),
        })
        onDone()
      },
      onError: dashboardFailed(m['dashboard.audienceList.audienceNotDeleted']()),
    }),
  )
  return { run: (id) => remove.mutate({ id }), busy: remove.isPending }
}
