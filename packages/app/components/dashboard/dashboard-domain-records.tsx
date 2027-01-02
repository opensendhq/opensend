import { DashboardDomainRecord } from '@/components/dashboard/dashboard-domain-record'
import { DASHBOARD_DOMAIN_RECORDS_EMPTY } from '@/constants/dashboard-domain-copy'
import type { DashboardDomainRecordsProps } from '@/types/interfaces/dashboard'
import { DASHBOARD_RECORD_COLUMNS } from '@/constants/dashboard'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DashboardDomainRecords({ records, label, isLoading }: DashboardDomainRecordsProps) {
  const columns = useMemo(() => DASHBOARD_RECORD_COLUMNS(), [])
  const listed = records !== undefined && records.length > 0

  return (
    <>
      <div className={listed ? 'max-md:hidden' : undefined}>
        <DataTable
          items={records}
          columns={columns}
          itemKey={(row) => row.id}
          isLoading={isLoading}
          empty={{ title: DASHBOARD_DOMAIN_RECORDS_EMPTY() }}
        />
      </div>
      {listed ? (
        <ul role="list" aria-label={label} className="bg-card rounded-surface divide-y border md:hidden">
          {records.map((record) => (
            <DashboardDomainRecord key={record.id} record={record} />
          ))}
        </ul>
      ) : null}
    </>
  )
}
