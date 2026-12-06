import {
  SITE_CHANGELOG_END_CLASS,
  SITE_CHANGELOG_END_LINKS_CLASS,
  SITE_CHANGELOG_TRACK_DETAILS,
  SITE_CHANGELOG_TRACK_ORDER,
} from '@/constants/site-changelog'
import type { SiteChangelogEndProps } from '@/types/interfaces/site-changelog'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { MoreLink } from '@repo/ui/components/more-link'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function SiteChangelogEnd({ detail }: SiteChangelogEndProps) {
  const others = SITE_CHANGELOG_TRACK_ORDER.filter((id) => id !== detail.track).map(
    (id) => SITE_CHANGELOG_TRACK_DETAILS[id],
  )

  return (
    <HomepageSection>
      <div className={cn(HOMEPAGE_INSET_CLASS, SITE_CHANGELOG_END_CLASS)}>
        <nav
          aria-label={m['site.changelog.otherTracks']()}
          className={SITE_CHANGELOG_END_LINKS_CLASS}
        >
          {others.map((other) => (
            <MoreLink key={other.track} to={other.path}>
              {m['site.changelog.trackChangelog']({ track: other.label() })}
            </MoreLink>
          ))}
        </nav>
      </div>
    </HomepageSection>
  )
}
