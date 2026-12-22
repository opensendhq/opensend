import {
  SITE_CHANGELOG_MARK_CLASS,
  SITE_CHANGELOG_PLATE_FIELD_CLASS,
  SITE_CHANGELOG_PLATE_FOOT_CLASS,
  SITE_CHANGELOG_PULSE_CLASS,
  SITE_CHANGELOG_PULSE_COLUMN_CLASS,
  SITE_CHANGELOG_PULSE_FOOT_MARK_CLASS,
  SITE_CHANGELOG_PULSE_NEWEST_CLASS,
  SITE_CHANGELOG_PULSE_OLDER_CLASS,
} from '@/constants/site-changelog'
import {
  siteChangelogAnchor,
  siteChangelogCount,
  siteChangelogDate,
  siteChangelogPulse,
  siteChangelogSummary,
} from '@/lib/site-changelog'
import type { SiteChangelogPulseProps } from '@/types/interfaces/site-changelog'
import { DOT_GROUND_CLASS, EDGE_SURFACE_CLASS } from '@repo/ui/constants/tones'
import { SITE_CHANGELOG_FILTERS } from '@/constants/site-changelog-sets'
import { m } from '@repo/messages/paraglide/messages'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'
import type { CSSProperties } from 'react'

export function SiteChangelogPulse({ detail }: SiteChangelogPulseProps) {
  const { days, pitch, square } = siteChangelogPulse(detail.releases)
  const summary = siteChangelogSummary({ ...detail, releases: days }, SITE_CHANGELOG_FILTERS.ALL)

  return (
    <Reveal when="load" delay={0.16}>
      <figure className={cn(EDGE_SURFACE_CLASS, 'overflow-hidden')}>
        <div className={cn(DOT_GROUND_CLASS, SITE_CHANGELOG_PLATE_FIELD_CLASS)}>
          <ol
            aria-label={summary}
            style={
              { '--pulse-pitch': `${pitch}px`, '--pulse-square': `${square}px` } as CSSProperties
            }
            className={SITE_CHANGELOG_PULSE_CLASS}
          >
            {days.map((release, index) => (
              <li key={release.date} className="flex">
                <a
                  href={`#${siteChangelogAnchor(release)}`}
                  aria-label={m['site.changelog.pulseDay']({
                    date: siteChangelogDate(release.date),
                    count: siteChangelogCount(release.changes.length),
                  })}
                  style={{ height: release.changes.length * pitch - (pitch - square) }}
                  className={cn(
                    SITE_CHANGELOG_PULSE_COLUMN_CLASS,
                    index === days.length - 1
                      ? SITE_CHANGELOG_PULSE_NEWEST_CLASS
                      : SITE_CHANGELOG_PULSE_OLDER_CLASS,
                  )}
                />
              </li>
            ))}
          </ol>
        </div>
        <figcaption className={SITE_CHANGELOG_PLATE_FOOT_CLASS}>
          <span
            aria-hidden
            className={cn(SITE_CHANGELOG_MARK_CLASS, SITE_CHANGELOG_PULSE_FOOT_MARK_CLASS)}
          />
          {summary}
        </figcaption>
      </figure>
    </Reveal>
  )
}
