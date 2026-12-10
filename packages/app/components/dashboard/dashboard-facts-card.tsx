import type { DashboardFactsCardProps } from '@/types/interfaces/dashboard-lists'
import { PropertyList } from '@repo/ui/components/property-list'

export function DashboardFactsCard({ items, columns }: DashboardFactsCardProps) {
  return (
    <div className="bg-card rounded-surface border p-6">
      <PropertyList items={items} columns={columns} />
    </div>
  )
}
