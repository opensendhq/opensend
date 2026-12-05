import { SiteLegal } from '@/components/site/pages/site-legal'
import { sitePrivacySections } from '@/constants/site-privacy'
import { m } from '@repo/messages/paraglide/messages'

export function SitePrivacy() {
  return (
    <SiteLegal
      lead={m['site.privacy.heroLead']()}
      rest={m['site.privacy.heroRest']()}
      notice={m['site.privacy.notice']()}
      sections={sitePrivacySections()}
    />
  )
}
