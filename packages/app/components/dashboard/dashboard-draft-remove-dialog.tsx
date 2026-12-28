import type { DashboardDraftRemoveDialogProps } from '@/types/interfaces/dashboard-inboxes'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { useDashboardDraftRemove } from '@/hooks/use-dashboard-draft-remove'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardDraftRemoveDialog({
  draftId,
  onClose,
  onRemoved,
}: DashboardDraftRemoveDialogProps) {
  const { busy, remove } = useDashboardDraftRemove()

  const discard = async (id: string): Promise<void> => {
    if (!(await remove([id]))) return
    onClose()
    onRemoved?.()
  }

  return (
    <DashboardRemoveDialog
      open={draftId !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={m['dashboard.drafts.discardTitle']()}
      description={m['dashboard.drafts.discardWarning']()}
      actionLabel={m['dashboard.drafts.discard']()}
      busy={busy}
      data-demo="discard-draft"
      onConfirm={() => {
        if (draftId) void discard(draftId)
      }}
    />
  )
}
