import type { DashboardThreadRemoveDialogProps } from '@/types/interfaces/dashboard-threads'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { useDashboardThreadRemove } from '@/hooks/use-dashboard-thread-remove'
import { threadsNamed } from '@/lib/dashboard-threads'
import { useRetained } from '@repo/ui/hooks/use-retained'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardThreadRemoveDialog({
  threads,
  onClose,
  onRemoved,
}: DashboardThreadRemoveDialogProps) {
  const { remove, busy } = useDashboardThreadRemove()
  const value = useRetained(threads.length > 0 ? threadsNamed(threads) : null) ?? ''

  const confirm = async () => {
    const gone = await remove(threads)
    if (!gone) return
    onClose()
    onRemoved?.()
  }

  return (
    <DashboardRemoveDialog
      open={threads.length > 0}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={m['dashboard.threads.deleteTitle']({ value })}
      description={m['dashboard.threads.deleteWarning']()}
      actionLabel={m['dashboard.threads.acts.delete']()}
      busy={busy}
      onConfirm={() => void confirm()}
    />
  )
}
