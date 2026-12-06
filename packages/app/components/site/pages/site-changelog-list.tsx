import { SiteChangelogRelease } from '@/components/site/pages/site-changelog-release'
import { siteChangelogAnchor, siteChangelogVisible } from '@/lib/site-changelog'
import type { SiteChangelogListProps } from '@/types/interfaces/site-changelog'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SITE_CHANGELOG_FILTERS } from '@/constants/site-changelog-sets'
import { SITE_CHANGELOG_EMPTY_CLASS } from '@/constants/site-changelog'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function SiteChangelogList({ detail, area, onArea }: SiteChangelogListProps) {
  const releases = siteChangelogVisible(detail.releases, area)
  const newest = detail.releases[0]

  if (releases.length === 0) {
    return (
      <HomepageSection>
        <div className={cn(HOMEPAGE_INSET_CLASS, SITE_CHANGELOG_EMPTY_CLASS)}>
          <EmptySlot
            framed
            icon={ClockCounterClockwise}
            title={m['site.changelog.emptyTitle']()}
            description={m['site.changelog.emptyLine']()}
            action={{
              label: m['site.changelog.filterClear'](),
              onClick: () => onArea(SITE_CHANGELOG_FILTERS.ALL),
            }}
          />
        </div>
      </HomepageSection>
    )
  }

  return releases.map((release) => (
    <SiteChangelogRelease
      key={siteChangelogAnchor(release)}
      detail={detail}
      release={release}
      latest={newest !== undefined && siteChangelogAnchor(newest) === siteChangelogAnchor(release)}
    />
  ))
}
