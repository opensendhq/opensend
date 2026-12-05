import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteChangelogDay } from '@/components/site/pages/site-changelog-day'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  SITE_CHANGELOG_ENTRIES,
  SITE_CHANGELOG_FILTER_ITEMS,
  SITE_CHANGELOG_FILTERS,
  siteChangelogArea,
  siteChangelogDays,
} from '@/constants/site-changelog'
import type { SiteChangelogFilter } from '@/types/types/site-changelog'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { FilterChip } from '@repo/ui/components/filter-chip'
import { FilterSelect } from '@repo/ui/components/filter-select'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function SiteChangelogList() {
  const [filter, setFilter] = useState<SiteChangelogFilter>(SITE_CHANGELOG_FILTERS.ALL)
  const days = siteChangelogDays(filter)
  const area = siteChangelogArea(filter)
  const shown = days.reduce((count, day) => count + day.entries.length, 0)

  return (
    <>
      <HomepageSection>
        <div
          className={cn(
            HOMEPAGE_INSET_CLASS,
            'bg-background flex flex-wrap items-center justify-between gap-3 py-4',
          )}
        >
          <p aria-live="polite" className="text-muted-foreground text-sm tabular-nums">
            {area
              ? m['site.changelog.shown']({ count: shown, total: SITE_CHANGELOG_ENTRIES.length })
              : m['site.changelog.total']({
                  count: SITE_CHANGELOG_ENTRIES.length,
                  days: days.length,
                })}
          </p>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {area ? (
              <FilterChip
                icon={area.icon}
                label={m['site.changelog.filterHeading']()}
                value={area.label()}
                removeLabel={m['site.changelog.filterClear']()}
                onRemove={() => setFilter(SITE_CHANGELOG_FILTERS.ALL)}
              />
            ) : null}
            <FilterSelect
              items={SITE_CHANGELOG_FILTER_ITEMS()}
              value={filter}
              defaultValue={SITE_CHANGELOG_FILTERS.ALL}
              onValueChange={setFilter}
              heading={m['site.changelog.filterHeading']()}
              aria-label={m['site.changelog.filterLabel']()}
            />
          </div>
        </div>
      </HomepageSection>
      {days.map((day) => (
        <SiteChangelogDay key={day.date} day={day} />
      ))}
      {days.length === 0 ? (
        <HomepageSection>
          <EmptySlot
            icon={ClockCounterClockwise}
            title={m['site.changelog.emptyTitle']()}
            description={m['site.changelog.emptyLine']()}
          />
        </HomepageSection>
      ) : null}
    </>
  )
}
