import { AdminStatePage } from '@/components/admin-state-page'
import type { AdminOutOfReachProps } from '@/types/interfaces/admin'
import { ArrowClockwise, PlugsConnected } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'

export function AdminOutOfReach({ message, onRetry }: AdminOutOfReachProps) {
  return (
    <AdminStatePage>
      <EmptySlot
        page
        icon={PlugsConnected}
        title={m['admin.reach.title']()}
        description={message}
        action={{ label: m['admin.reach.retry'](), icon: ArrowClockwise, onClick: onRetry, retry: true }}
      />
    </AdminStatePage>
  )
}
