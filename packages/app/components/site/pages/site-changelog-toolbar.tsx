import {
  SITE_CHANGELOG_SUMMARY_LINE_CLASS,
  SITE_CHANGELOG_TOOLBAR_CLASS,
  SITE_CHANGELOG_TOOLS_CLASS,
} from '@/constants/site-changelog'
import {
  siteChangelogAreaOf,
  siteChangelogFilterItems,
  siteChangelogMarkdown,
  siteChangelogSummary,
} from '@/lib/site-changelog'
import { SITE_CHANGELOG_FILTERS, SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { SiteChangelogToolbarProps } from '@/types/interfaces/site-changelog'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { FilterSelect } from '@repo/ui/components/filter-select'
import { DocsCopyPage } from '@/components/docs/docs-copy-page'
import { FilterChip } from '@repo/ui/components/filter-chip'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function SiteChangelogToolbar({ detail, area, onArea }: SiteChangelogToolbarProps) {
  const chosen = siteChangelogAreaOf(area)

  return (
    <HomepageSection>
      <div className={cn(HOMEPAGE_INSET_CLASS, SITE_CHANGELOG_TOOLBAR_CLASS)}>
        <p className={SITE_CHANGELOG_SUMMARY_LINE_CLASS}>
          <AnimatedNumber spoken value={siteChangelogSummary(detail, area)} />
        </p>
        <div className={SITE_CHANGELOG_TOOLS_CLASS}>
          {chosen ? (
            <FilterChip
              icon={chosen.icon}
              label={m['site.changelog.filterHeading']()}
              value={chosen.label()}
              removeLabel={m['site.changelog.filterClear']()}
              onRemove={() => onArea(SITE_CHANGELOG_FILTERS.ALL)}
            />
          ) : null}
          {detail.track === SITE_CHANGELOG_TRACKS.PLATFORM ? (
            <FilterSelect
              edge
              items={siteChangelogFilterItems(detail)}
              value={area}
              defaultValue={SITE_CHANGELOG_FILTERS.ALL}
              onValueChange={onArea}
              heading={m['site.changelog.filterHeading']()}
              aria-label={m['site.changelog.filterLabel']()}
            />
          ) : null}
          <DocsCopyPage markdown={(origin) => siteChangelogMarkdown(detail.track, origin)} />
        </div>
      </div>
    </HomepageSection>
  )
}
