import type { DashboardInboxRemoveDialogProps } from '@/types/interfaces/dashboard-inboxes'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardInboxRemoveLine } from '@/components/dashboard/dashboard-inbox-remove-line'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'

export function DashboardInboxRemoveDialog({
  inbox,
  onClose,
  onRemoved,
}: DashboardInboxRemoveDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const remove = useMutation(
    api.inboxes.remove.mutationOptions({
      onSuccess: () => {
        onClose()
        onRemoved()
        void queryClient.invalidateQueries(api.inboxes.list.pathFilter())
        void queryClient.invalidateQueries(api.threads.list.pathFilter())
        void queryClient.invalidateQueries(api.drafts.list.pathFilter())
        toast.success(m['dashboard.inboxes.deleted'](), {
          description: m['dashboard.inboxes.deletedLine'](),
        })
      },
      onError: dashboardFailed(m['dashboard.inboxes.notDeleted']()),
    }),
  )

  return (
    <DashboardRemoveDialog
      open={inbox !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={m['dashboard.inboxes.deleteTitle']({
        value: inbox?.address ?? m['dashboard.inboxes.thisInbox'](),
      })}
      description={<DashboardInboxRemoveLine />}
      actionLabel={m['dashboard.inboxes.deleteInbox']()}
      confirmWord={inbox?.address}
      busy={remove.isPending}
      onConfirm={() => {
        if (inbox) remove.mutate({ id: inbox.id })
      }}
    />
  )
}
