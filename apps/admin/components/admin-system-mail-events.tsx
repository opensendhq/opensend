import { ADMIN_SYSTEM_MAIL_EVENT_COLUMNS } from '@/constants/admin-columns'
import { adminSystemMailEventItem } from '@/lib/admin-rows'
import type { AdminSystemMailPartProps } from '@/types/interfaces/admin-data'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminSystemMailEvents({ email, loading }: AdminSystemMailPartProps) {
  return (
    <DataTable
      items={email?.events.map(adminSystemMailEventItem)}
      columns={ADMIN_SYSTEM_MAIL_EVENT_COLUMNS()}
      itemKey={(row) => row.id}
      isLoading={loading}
      rowLabel={(row) => row.event}
      empty={{
        icon: ClockCounterClockwise,
        title: m['admin.send.eventsEmptyTitle'](),
        description: m['admin.send.eventsEmptyDescription'](),
      }}
    />
  )
}
