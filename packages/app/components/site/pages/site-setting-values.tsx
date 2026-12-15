import { SiteCard } from '@/components/site/site-card'
import type { SiteSettingValuesProps } from '@/types/interfaces/site-sending'
import { Key } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PropertyList } from '@repo/ui/components/property-list'

export function SiteSettingValues({ values }: SiteSettingValuesProps) {
  return (
    <SiteCard icon={Key} title={m['site.platform.valuesTitle']()}>
      <PropertyList
        columns={1}
        items={values.map((value) => ({
          id: value.id,
          label: value.label(),
          value: value.name,
          copy: value.name,
          mono: true,
        }))}
      />
    </SiteCard>
  )
}
