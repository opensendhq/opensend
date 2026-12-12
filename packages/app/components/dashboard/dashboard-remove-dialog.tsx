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
  'data-demo': demo,
}: DashboardRemoveDialogProps) {
  return (
    <ConfirmDestructive
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      actionLabel={actionLabel}
      actionDemo={demo}
      cancelLabel={cancelLabel}
      confirmWord={confirmWord}
      busy={busy}
      onConfirm={onConfirm}
    />
  )
}
