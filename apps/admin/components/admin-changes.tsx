import { ADMIN_CHANGE_COLUMNS } from '@/constants/admin-columns'
import { adminChangeItem } from '@/lib/admin-rows'
import type { AdminChangesProps } from '@/types/interfaces/admin-data'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SectionHeading } from '@repo/ui/components/section-heading'

export function AdminChanges({ changes }: AdminChangesProps) {
  return (
    <div>
      <SectionHeading
        title={m['admin.changes.title']()}
        description={m['admin.changes.description']()}
      />
      <DataTable
        items={changes.map(adminChangeItem)}
        columns={ADMIN_CHANGE_COLUMNS()}
        itemKey={(row) => row.id}
        rowLabel={(row) => row.when}
        empty={{
          icon: ClockCounterClockwise,
          title: m['admin.changes.emptyTitle'](),
          description: m['admin.changes.emptyDescription'](),
        }}
      />
    </div>
  )
}
