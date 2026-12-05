import { SiteChangelogLatest } from '@/components/site/pages/site-changelog-latest'
import { SiteChangelogList } from '@/components/site/pages/site-changelog-list'
import { SiteHero } from '@/components/site/site-hero'
import { SitePage } from '@/components/site/site-page'
import { docsPagePath } from '@/constants/docs-nav'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteChangelog() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.changelog.heroLead']()}
        rest={m['site.changelog.heroRest']()}
        docs={docsPagePath('')}
        aside={<SiteChangelogLatest />}
      />
      <SiteChangelogList />
    </SitePage>
  )
}
