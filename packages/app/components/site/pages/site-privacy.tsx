import { SiteLegal } from '@/components/site/pages/site-legal'
import { sitePrivacySections } from '@/constants/site-privacy'
import { SITE_PRIVACY_IN_FORCE } from '@/constants/site-legal'
import { m } from '@repo/messages/paraglide/messages'

export function SitePrivacy() {
  return (
    <SiteLegal
      lead={m['site.privacy.heroLead']()}
      rest={m['site.privacy.heroRest']()}
      since={SITE_PRIVACY_IN_FORCE}
      sections={sitePrivacySections()}
    />
  )
}
