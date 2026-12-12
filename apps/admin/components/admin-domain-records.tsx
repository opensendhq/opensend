import { ADMIN_RECORD_COLUMNS } from '@/constants/admin-columns'
import { adminRecordItem } from '@/lib/admin-rows'
import type { AdminDomainPartProps } from '@/types/interfaces/admin-data'
import { ListChecks } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminDomainRecords({ domain, loading }: AdminDomainPartProps) {
  return (
    <div>
      <DataTable
        items={domain?.recordList.map(adminRecordItem)}
        columns={ADMIN_RECORD_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={loading}
        rowLabel={(row) => `${row.type} ${row.host}`}
        empty={{
          icon: ListChecks,
          title: m['admin.domain.recordsEmptyTitle'](),
          description: m['admin.domain.recordsEmptyDescription'](),
        }}
      />
    </div>
  )
}
