import { DASHBOARD_THREADS_AT_ONCE } from '@/constants/dashboard-threads'
import { threadChangeTitle, threadRestored, threadsNamed } from '@/lib/dashboard-threads'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardThreadChanger } from '@/types/interfaces/dashboard-threads'
import type { DashboardApiThreadChange } from '@/types/types/dashboard-api'
import type { DashboardThreadEdit, DashboardThreadState } from '@/types/types/dashboard-threads'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardThreadChange(): DashboardThreadChanger {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { mutateAsync, isPending } = useMutation(api.threads.update.mutationOptions())

  const made = async (
    threads: readonly DashboardThreadState[],
    editOf: (thread: DashboardThreadState) => DashboardThreadEdit,
    failedTitle: string,
  ): Promise<DashboardThreadState[]> => {
    const edits: DashboardApiThreadChange[] = threads.map((thread) => ({
      ...editOf(thread),
      id: thread.id,
    }))
    const settled: PromiseSettledResult<unknown>[] = []
    for (let start = 0; start < edits.length; start += DASHBOARD_THREADS_AT_ONCE) {
      const group = edits.slice(start, start + DASHBOARD_THREADS_AT_ONCE)
      settled.push(...(await Promise.allSettled(group.map((edit) => mutateAsync(edit)))))
    }
    void queryClient.invalidateQueries(api.threads.pathFilter())
    void queryClient.invalidateQueries(api.inboxes.pathFilter())
    const failure = settled.find((result) => result.status === 'rejected')
    if (failure) dashboardFailed(failedTitle)(failure.reason)
    return threads.filter((_thread, index) => settled[index]?.status === 'fulfilled')
  }

  const undo = async (
    threads: readonly DashboardThreadState[],
    edit: DashboardThreadEdit,
  ): Promise<void> => {
    const back = await made(
      threads,
      (thread) => threadRestored(thread, edit),
      m['dashboard.threads.notUndone'](),
    )
    if (back.length === 0) return
    toast.success(m['dashboard.threads.undone'](), { description: threadsNamed(back) })
  }

  return {
    busy: isPending,
    change: async (threads, edit) => {
      const done = await made(threads, () => edit, m['dashboard.threads.notChanged']())
      if (done.length === 0) return false
      toast.success(threadChangeTitle(edit), {
        description: threadsNamed(done),
        action: {
          label: m['dashboard.threads.undo'](),
          onClick: () => void undo(done, edit),
        },
      })
      return true
    },
  }
}
