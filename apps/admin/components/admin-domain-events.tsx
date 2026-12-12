import { ADMIN_DOMAIN_EVENT_COLUMNS } from '@/constants/admin-columns'
import { adminDomainEventItem } from '@/lib/admin-rows'
import type { AdminDomainPartProps } from '@/types/interfaces/admin-data'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminDomainEvents({ domain, loading }: AdminDomainPartProps) {
  return (
    <div>
      <DataTable
        items={domain?.events.map(adminDomainEventItem)}
        columns={ADMIN_DOMAIN_EVENT_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={loading}
        rowLabel={(row) => row.title}
        empty={{
          icon: ClockCounterClockwise,
          title: m['admin.domain.eventsEmptyTitle'](),
          description: m['admin.domain.eventsEmptyDescription'](),
        }}
      />
    </div>
  )
}
