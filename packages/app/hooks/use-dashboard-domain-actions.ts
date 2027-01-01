import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { domainReasonOf } from '@/lib/dashboard-domain-rows'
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
  const way = useDashboardServerWay()
  const refresh = () => queryClient.invalidateQueries(api.domains.pathFilter())
  const verify = useMutation(
    api.domains.verify.mutationOptions({
      onSuccess: (checked) => {
        void refresh()
        if (checked.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED) {
          toast.success(m['dashboard.domain.domainVerified'](), {
            description: m['dashboard.domain.canSendNow']({ name: checked.name }),
          })
          return
        }
        const description =
          domainReasonOf(way, checked.events) || m['dashboard.domain.someRecordsHaveNot']()
        if (checked.status === DASHBOARD_DOMAIN_STATUSES.FAILED) {
          toast.error(m['dashboard.domain.cannotSend'](), { description })
        } else {
          toast.info(m['dashboard.domain.stillPending'](), { description })
        }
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
