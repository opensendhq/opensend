import type { DashboardDomainRecordProps } from '@/types/interfaces/dashboard'
import { PropertyList } from '@repo/ui/components/property-list'
import { dashboardRecordFacts } from '@/constants/dashboard'
import { PROPERTY_LIST_VARIANTS } from '@repo/ui/constants/shell'
import { Badge } from '@repo/ui/components/badge'

export function DashboardDomainRecord({ record }: DashboardDomainRecordProps) {
  return (
    <li className="pb-3 pt-4">
      <div className="flex items-center justify-between gap-3 px-5">
        <h3 className="text-sm font-medium">{record.type}</h3>
        <Badge variant={record.status}>{record.statusLabel}</Badge>
      </div>
      <PropertyList
        variant={PROPERTY_LIST_VARIANTS.ROWS}
        items={dashboardRecordFacts(record)}
        className="divide-y-0 [&>div]:py-2"
      />
    </li>
  )
}
