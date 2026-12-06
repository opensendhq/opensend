import { SiteLegal } from '@/components/site/pages/site-legal'
import { SITE_LEGAL_IN_FORCE } from '@/constants/site-legal'
import { siteTermsSections } from '@/constants/site-terms'
import { m } from '@repo/messages/paraglide/messages'

export function SiteTerms() {
  return (
    <SiteLegal
      lead={m['site.terms.heroLead']()}
      rest={m['site.terms.heroRest']()}
      since={SITE_LEGAL_IN_FORCE}
      sections={siteTermsSections()}
    />
  )
}
