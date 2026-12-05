import { SiteCard } from '@/components/site/site-card'
import { SITE_PLATFORM_ENV_ADDRESS, SITE_PLATFORM_ENV_KEY } from '@/constants/site-platform'
import { SITE_SELF_HOST_ENV } from '@/constants/site-self-host-env'
import { Key } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PropertyList } from '@repo/ui/components/property-list'

export function SitePlatformValues() {
  return (
    <SiteCard icon={Key} title={m['site.platform.valuesTitle']()}>
      <PropertyList
        columns={1}
        items={[
          {
            id: 'key',
            label: m['site.platform.valueKey'](),
            value: SITE_PLATFORM_ENV_KEY,
            copy: SITE_PLATFORM_ENV_KEY,
            mono: true,
          },
          {
            id: 'from',
            label: m['site.platform.valueFrom'](),
            value: SITE_SELF_HOST_ENV.MAIL_FROM,
            copy: SITE_SELF_HOST_ENV.MAIL_FROM,
            mono: true,
          },
          {
            id: 'tenancy',
            label: m['site.platform.valueTenancy'](),
            value: SITE_SELF_HOST_ENV.PLATFORM_TENANCY,
            copy: SITE_SELF_HOST_ENV.PLATFORM_TENANCY,
            mono: true,
          },
          {
            id: 'address',
            label: m['site.platform.valueAddress'](),
            value: SITE_PLATFORM_ENV_ADDRESS,
            copy: SITE_PLATFORM_ENV_ADDRESS,
            mono: true,
          },
        ]}
      />
    </SiteCard>
  )
}
