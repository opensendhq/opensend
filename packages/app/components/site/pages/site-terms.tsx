import { SiteLegal } from '@/components/site/pages/site-legal'
import { siteTermsSections } from '@/constants/site-terms'
import { m } from '@repo/messages/paraglide/messages'

export function SiteTerms() {
  return (
    <SiteLegal
      lead={m['site.terms.heroLead']()}
      rest={m['site.terms.heroRest']()}
      notice={m['site.terms.notice']()}
      sections={siteTermsSections()}
    />
  )
}
