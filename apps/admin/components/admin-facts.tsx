import { ADMIN_CARD_CLASS, ADMIN_FACTS_COLUMNS } from '@/constants/admin-data'
import type { AdminFactsProps } from '@/types/interfaces/admin-data'
import { PropertyList } from '@repo/ui/components/property-list'

export function AdminFacts({ items, columns = ADMIN_FACTS_COLUMNS }: AdminFactsProps) {
  return (
    <div className={ADMIN_CARD_CLASS}>
      <PropertyList items={items} columns={columns} />
    </div>
  )
}
