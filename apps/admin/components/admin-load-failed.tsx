import type { AdminLoadFailedProps } from '@/types/interfaces/admin-data'
import { ArrowClockwise, PlugsConnected } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'

export function AdminLoadFailed({ message, onRetry }: AdminLoadFailedProps) {
  return (
    <EmptySlot
      framed
      icon={PlugsConnected}
      title={m['admin.list.failedTitle']()}
      description={message}
      action={{
        label: m['admin.list.retry'](),
        icon: ArrowClockwise,
        onClick: onRetry,
        retry: true,
      }}
    />
  )
}
