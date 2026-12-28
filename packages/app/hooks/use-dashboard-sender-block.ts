import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardSenderBlocker } from '@/types/interfaces/dashboard-inboxes'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDashboardSenderBlock(inboxId: string): DashboardSenderBlocker {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { mutateAsync, isPending } = useMutation(
    api.inboxes.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.inboxes.get.queryKey({ id: inboxId }), next)
      },
    }),
  )

  return {
    busy: isPending,
    apply: async ({ entry, blocks }, after) => {
      try {
        await mutateAsync({ id: inboxId, ...(blocks ? { block: [entry] } : { unblock: [entry] }) })
      } catch (cause) {
        dashboardFailed(
          blocks
            ? m['dashboard.inbox.senderNotBlocked']()
            : m['dashboard.inbox.senderNotUnblocked'](),
        )(cause)
        return
      }
      await after()
      toast.success(
        blocks ? m['dashboard.inbox.senderBlocked']() : m['dashboard.inbox.senderUnblocked'](),
        {
          description: blocks
            ? m['dashboard.inbox.senderBlockedLine']({ value: entry })
            : m['dashboard.inbox.senderUnblockedLine']({ value: entry }),
        },
      )
    },
  }
}
