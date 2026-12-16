import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardItemAction,
  DashboardItemActionProps,
} from '@/types/interfaces/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardEmailCancel({ onDone }: DashboardItemActionProps): DashboardItemAction {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const cancel = useMutation(
    api.emails.cancel.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries(api.emails.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success(m['dashboard.email.emailCancelled'](), {
          description: m['dashboard.email.itWillNotBe'](),
        })
        onDone()
      },
      onError: dashboardFailed(m['dashboard.email.emailNotCancelled']()),
    }),
  )
  return { run: (id) => cancel.mutate({ id }), busy: cancel.isPending }
}
