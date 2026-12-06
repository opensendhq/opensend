import { SITE_CHANGELOG_FILTERS, SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { SiteChangelogToolbar } from '@/components/site/pages/site-changelog-toolbar'
import { SiteChangelogTracks } from '@/components/site/pages/site-changelog-tracks'
import { siteChangelogPublished, siteChangelogTrackOf } from '@/lib/site-changelog'
import { SiteChangelogPlate } from '@/components/site/pages/site-changelog-plate'
import { SiteChangelogPulse } from '@/components/site/pages/site-changelog-pulse'
import type { SiteChangelogAreaChoice } from '@/types/interfaces/site-changelog'
import { BookOpenText, ClockCounterClockwise, Rss } from '@phosphor-icons/react'
import { SiteChangelogList } from '@/components/site/pages/site-changelog-list'
import { SiteChangelogEnd } from '@/components/site/pages/site-changelog-end'
import { SITE_CHANGELOG_TRACK_DETAILS } from '@/constants/site-changelog'
import type { SiteChangelogFilter } from '@/types/types/site-changelog'
import { SitePageContext } from '@/lib/site-page-context'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { SitePage } from '@/components/site/site-page'
import { SiteHero } from '@/components/site/site-hero'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_FEEDS } from '@repo/ui/constants/urls'
import { Button } from '@repo/ui/components/button'
import { use, useState } from 'react'
import { Link } from 'react-router'

export function SiteChangelog() {
  const page = use(SitePageContext)
  const track = siteChangelogTrackOf(page?.link.to ?? '') ?? SITE_CHANGELOG_TRACKS.PLATFORM
  const detail = SITE_CHANGELOG_TRACK_DETAILS[track]
  const [choice, setChoice] = useState<SiteChangelogAreaChoice>({
    track,
    area: SITE_CHANGELOG_FILTERS.ALL,
  })
  const area = choice.track === track ? choice.area : SITE_CHANGELOG_FILTERS.ALL
  const choose = (next: SiteChangelogFilter) => setChoice({ track, area: next })

  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        tag={{ icon: ClockCounterClockwise, label: m['site.changelog.tag']() }}
        lead={detail.lead()}
        rest={detail.rest(siteChangelogPublished(detail))}
        steady
        swapKey={track}
        aside={
          detail.version ? (
            <SiteChangelogPlate detail={detail} />
          ) : (
            <SiteChangelogPulse detail={detail} />
          )
        }
        wideAside
        actions={
          <>
            <Button asChild size="lg" variant="outline">
              <Link to={detail.docs} className="no-underline">
                <BookOpenText />
                {m['site.kit.readDocs']()}
              </Link>
            </Button>
            {SITE_FEEDS ? (
              <Button asChild size="lg" variant="outline">
                <a href={detail.feed} className="no-underline">
                  <Rss />
                  {m['site.changelog.feed']()}
                </a>
              </Button>
            ) : null}
          </>
        }
      />
      <SiteChangelogTracks track={track} />
      <SiteChangelogToolbar detail={detail} area={area} onArea={choose} />
      <SiteChangelogList key={`${track}-${area}`} detail={detail} area={area} onArea={choose} />
      <SiteChangelogEnd detail={detail} />
    </SitePage>
  )
}
