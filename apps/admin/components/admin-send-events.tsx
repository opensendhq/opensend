import { ADMIN_EMAIL_EVENT_COLUMNS } from '@/constants/admin-columns'
import { adminEmailEventItem } from '@/lib/admin-rows'
import type { AdminSendPartProps } from '@/types/interfaces/admin-data'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminSendEvents({ email, loading }: AdminSendPartProps) {
  return (
    <DataTable
      items={email?.events.map(adminEmailEventItem)}
      columns={ADMIN_EMAIL_EVENT_COLUMNS()}
      itemKey={(row) => row.id}
      isLoading={loading}
      rowLabel={(row) => row.status}
      empty={{
        icon: ClockCounterClockwise,
        title: m['admin.send.eventsEmptyTitle'](),
        description: m['admin.send.eventsEmptyDescription'](),
      }}
    />
  )
}
