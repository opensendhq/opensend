import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_STICKY_TOP_CLASS } from '@/constants/homepage'
import {
  SITE_CHANGELOG_AREA_DETAILS,
  SITE_CHANGELOG_DAY_CLASS,
  siteChangelogCount,
  siteChangelogDate,
} from '@/constants/site-changelog'
import type { SiteChangelogDayProps } from '@/types/interfaces/site-changelog'
import { MoreLink } from '@repo/ui/components/more-link'
import { StripCard } from '@repo/ui/components/strip-card'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { cn } from '@repo/ui/lib/utils'

export function SiteChangelogDay({ day }: SiteChangelogDayProps) {
  return (
    <HomepageSection className={SITE_CHANGELOG_DAY_CLASS}>
      <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-8 lg:py-12 lg:pr-6')}>
        <h2 className={cn('lg:sticky', HOMEPAGE_STICKY_TOP_CLASS)}>
          <time
            dateTime={day.date}
            className="text-foreground block text-[26px] font-medium leading-8 tracking-[-0.03em]"
          >
            {siteChangelogDate(day.date)}
          </time>
          <span className="text-muted-foreground mt-2 block text-sm font-normal tabular-nums">
            {siteChangelogCount(day.entries.length)}
          </span>
        </h2>
      </div>
      <ol className="bg-background grid content-start gap-4 p-6 sm:grid-cols-2 sm:p-8 lg:p-10">
        {day.entries.map((entry) => {
          const area = SITE_CHANGELOG_AREA_DETAILS[entry.area]

          return (
            <li key={entry.id} className="grid min-w-0">
              <StripCard
                tone={area.tone}
                label={area.label()}
                mark={<ToneTile icon={area.icon} />}
                title={entry.title()}
                ticks
              >
                <p>{entry.line()}</p>
                {entry.to && entry.more ? (
                  <MoreLink to={entry.to} className="mt-3">
                    {entry.more()}
                  </MoreLink>
                ) : null}
              </StripCard>
            </li>
          )
        })}
      </ol>
    </HomepageSection>
  )
}
