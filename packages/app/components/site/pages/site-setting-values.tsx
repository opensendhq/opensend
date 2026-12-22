import { SiteRowsCard } from '@/components/site/site-rows-card'
import type { SiteSettingValuesProps } from '@/types/interfaces/site-sending'
import { m } from '@repo/messages/paraglide/messages'

export function SiteSettingValues({ icon, items }: SiteSettingValuesProps) {
  return (
    <SiteRowsCard
      icon={icon}
      title={m['site.platform.valuesTitle']()}
      line={m['site.platform.valuesLine']()}
      items={items}
    >
      {m['site.platform.valuesHole']()}
    </SiteRowsCard>
  )
}
