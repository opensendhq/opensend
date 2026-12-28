import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import type { DashboardSenderDialogProps } from '@/types/interfaces/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardSenderDialog({
  change,
  busy,
  onClose,
  onConfirm,
}: DashboardSenderDialogProps) {
  const value = change?.entry ?? ''
  const { blocks = true, moves = false } = change ?? {}
  const blockLine = moves ? m['dashboard.inbox.blockLineMoves']() : m['dashboard.inbox.blockLine']()
  const unblockLine = moves
    ? m['dashboard.inbox.unblockLineMoves']()
    : m['dashboard.inbox.unblockLine']()

  return (
    <DashboardRemoveDialog
      open={change !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={
        blocks
          ? m['dashboard.inbox.blockTitle']({ value })
          : m['dashboard.inbox.unblockTitle']({ value })
      }
      description={blocks ? blockLine : unblockLine}
      actionLabel={
        blocks ? m['dashboard.inbox.blockSender']() : m['dashboard.inbox.unblockSender']()
      }
      busy={busy}
      onConfirm={() => {
        if (change) onConfirm(change)
      }}
    />
  )
}
