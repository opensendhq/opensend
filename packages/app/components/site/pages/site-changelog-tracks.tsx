import {
  SITE_CHANGELOG_TAB_LONG_CLASS,
  SITE_CHANGELOG_TAB_SHORT_CLASS,
  SITE_CHANGELOG_TRACK_DETAILS,
  SITE_CHANGELOG_TRACK_ORDER,
} from '@/constants/site-changelog'
import { siteChangelogDay, siteChangelogShort, siteChangelogVersion } from '@/lib/site-changelog'
import type { SiteChangelogTracksProps } from '@/types/interfaces/site-changelog'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { FigureLinks } from '@repo/ui/components/figure-links'
import { m } from '@repo/messages/paraglide/messages'

export function SiteChangelogTracks({ track }: SiteChangelogTracksProps) {
  const items = SITE_CHANGELOG_TRACK_ORDER.map((id) => {
    const detail = SITE_CHANGELOG_TRACK_DETAILS[id]
    const newest = detail.releases[0]

    return {
      value: id,
      label: detail.label(),
      href: detail.path,
      icon: detail.icon,
      meta: detail.version ? (
        siteChangelogVersion(detail.version)
      ) : newest ? (
        <>
          <span className={SITE_CHANGELOG_TAB_SHORT_CLASS}>{siteChangelogShort(newest.date)}</span>
          <span className={SITE_CHANGELOG_TAB_LONG_CLASS}>{siteChangelogDay(newest.date)}</span>
        </>
      ) : null,
    }
  })

  return (
    <HomepageSection>
      <FigureLinks
        items={items}
        value={track}
        keepLabels
        wrapped
        aria-label={m['site.changelog.nav']()}
      />
    </HomepageSection>
  )
}
