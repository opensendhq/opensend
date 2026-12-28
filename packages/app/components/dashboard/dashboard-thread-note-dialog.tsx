import type { DashboardThreadNoteDialogProps } from '@/types/interfaces/dashboard-thread'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'

export function DashboardThreadNoteDialog({
  threadId,
  note,
  onClose,
}: DashboardThreadNoteDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const remove = useMutation(
    api.notes.remove.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries(api.threads.get.pathFilter())
        onClose()
        toast.success(m['dashboard.thread.noteDeleted'](), {
          description: m['dashboard.thread.noteDeletedLine'](),
        })
      },
      onError: dashboardFailed(m['dashboard.thread.noteNotDeleted']()),
    }),
  )

  return (
    <DashboardRemoveDialog
      open={note !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={m['dashboard.thread.deleteNoteTitle']()}
      description={m['dashboard.thread.deleteNoteWarning']()}
      actionLabel={m['dashboard.thread.deleteNote']()}
      busy={remove.isPending}
      onConfirm={() => {
        if (note) remove.mutate({ id: threadId, note: note.id })
      }}
    />
  )
}
