import type { DashboardRemoveDialogProps } from '@/types/interfaces/dashboard-live'
import { ConfirmDestructive } from '@repo/ui/components/confirm-destructive'

export function DashboardRemoveDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  cancelLabel,
  confirmWord,
  busy,
  onConfirm,
}: DashboardRemoveDialogProps) {
  return (
    <ConfirmDestructive
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      actionLabel={actionLabel}
      cancelLabel={cancelLabel}
      confirmWord={confirmWord}
      busy={busy}
      onConfirm={onConfirm}
    />
  )
}
