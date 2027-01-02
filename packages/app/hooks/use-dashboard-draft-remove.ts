import { getLocale } from '@repo/messages/paraglide/runtime'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardDraftRemove() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { mutateAsync, isPending } = useMutation(api.drafts.remove.mutationOptions())

  return {
    busy: isPending,
    remove: async (ids: readonly string[]): Promise<boolean> => {
      const settled = await Promise.allSettled(ids.map((id) => mutateAsync({ id })))
      void queryClient.invalidateQueries(api.drafts.list.pathFilter())
      void queryClient.invalidateQueries(api.threads.pathFilter())
      void queryClient.invalidateQueries(api.inboxes.pathFilter())
      const failure = settled.find((result) => result.status === 'rejected')
      if (failure) dashboardFailed(m['dashboard.drafts.notDiscarded']())(failure.reason)
      const gone = settled.filter(({ status }) => status === 'fulfilled').length
      if (gone === 0) return false
      toast.success(
        gone === 1 ? m['dashboard.drafts.discarded']() : m['dashboard.drafts.discardedMany'](),
        {
          description:
            gone === 1
              ? m['dashboard.drafts.discardedLine']()
              : m['dashboard.drafts.discardedManyLine']({ count: gone.toLocaleString(getLocale()) }),
        },
      )
      return true
    },
  }
}
