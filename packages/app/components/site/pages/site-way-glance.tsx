import { SiteRowsCard } from '@/components/site/site-rows-card'
import type { SiteWayGlanceProps } from '@/types/interfaces/site-way'
import { m } from '@repo/messages/paraglide/messages'

export function SiteWayGlance({ page }: SiteWayGlanceProps) {
  return (
    <SiteRowsCard
      icon={page.mark}
      title={m['site.way.glanceTitle']()}
      line={m['site.way.glanceLine']()}
      items={page.glance.map((row) => ({ id: row.id, label: row.label(), value: row.value() }))}
    />
  )
}
