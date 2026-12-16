import { SiteLegal } from '@/components/site/pages/site-legal'
import { siteAccessibilitySections } from '@/constants/site-accessibility'
import { SITE_ACCESSIBILITY_REVIEWED } from '@/constants/site-legal'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export function SiteAccessibility() {
  return (
    <SiteLegal
      lead={m['site.accessibility.heroLead']()}
      rest={m['site.accessibility.heroRest']({ product: PRODUCT_NAME })}
      since={SITE_ACCESSIBILITY_REVIEWED}
      sinceLabel={(date) => m['site.accessibility.reviewed']({ date })}
      sections={siteAccessibilitySections()}
    />
  )
}
