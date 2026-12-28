import { dashboardFailed } from '@/lib/dashboard-toasts'
import { threadsNamed } from '@/lib/dashboard-threads'
import type { DashboardThreadState } from '@/types/types/dashboard-threads'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardThreadRemove() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { mutateAsync, isPending } = useMutation(api.threads.remove.mutationOptions())

  return {
    busy: isPending,
    remove: async (threads: readonly DashboardThreadState[]): Promise<boolean> => {
      const settled = await Promise.allSettled(threads.map(({ id }) => mutateAsync({ id })))
      void queryClient.invalidateQueries(api.threads.list.pathFilter())
      void queryClient.invalidateQueries(api.inboxes.pathFilter())
      void queryClient.invalidateQueries(api.drafts.list.pathFilter())
      const failure = settled.find((result) => result.status === 'rejected')
      if (failure) dashboardFailed(m['dashboard.threads.notDeleted']())(failure.reason)
      const gone = threads.filter((_thread, index) => settled[index]?.status === 'fulfilled')
      if (gone.length === 0) return false
      toast.success(m['dashboard.threads.deleted'](), {
        description: m['dashboard.threads.deletedLine']({ value: threadsNamed(gone) }),
      })
      return true
    },
  }
}
