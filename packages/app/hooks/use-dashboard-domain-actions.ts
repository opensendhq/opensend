import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardDomainActions,
  DashboardDomainActionsProps,
} from '@/types/interfaces/dashboard-dns'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardDomainActions({
  onRemoved,
}: DashboardDomainActionsProps): DashboardDomainActions {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries(api.domains.pathFilter())
  const verify = useMutation(
    api.domains.verify.mutationOptions({
      onSuccess: (checked) => {
        void refresh()
        const verified = checked.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED
        toast.success(
          verified ? m['dashboard.domain.domainVerified']() : m['dashboard.domain.stillPending'](),
          {
            description: verified
              ? m['dashboard.domain.canSendNow']({ name: checked.name })
              : m['dashboard.domain.someRecordsHaveNot'](),
          },
        )
      },
      onError: dashboardFailed(m['dashboard.domain.notChecked']()),
    }),
  )
  const remove = useMutation(
    api.domains.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success(m['dashboard.domain.domainDeleted'](), {
          description: m['dashboard.domain.nothingCanBeSent'](),
        })
        onRemoved()
      },
      onError: dashboardFailed(m['dashboard.domain.domainNotDeleted']()),
    }),
  )
  return {
    check: (id) => verify.mutate({ id }),
    remove: (id) => remove.mutate({ id }),
    checking: verify.isPending,
    deleting: remove.isPending,
  }
}
