import { SITE_RELEASES_HEAD, SITE_SHARE_PATHS_HEAD } from '@/constants/scripts'
import { SITE_CHANGELOG_TRACK_DETAILS, SITE_CHANGELOG_TRACK_ORDER } from '@/constants/site-changelog'
import { shareCards } from '@/lib/site-share'
import type { SiteReleaseFact } from '@/types/interfaces/site-changelog'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'

const publishedOf = (track: SiteChangelogTrack): SiteReleaseFact[] =>
  SITE_CHANGELOG_TRACK_DETAILS[track].releases.flatMap(({ version, published }) =>
    version && published ? [{ version, published }] : [],
  )

export const siteReleasesSource = (): string => {
  const facts = Object.fromEntries(
    SITE_CHANGELOG_TRACK_ORDER.map((track) => [track, publishedOf(track)] as const).filter(
      ([, releases]) => releases.length > 0,
    ),
  )
  return `${SITE_RELEASES_HEAD}${JSON.stringify(facts, null, 2)}\n`
}

export const siteSharePathsSource = (): string =>
  `${SITE_SHARE_PATHS_HEAD}${JSON.stringify(
    shareCards()
      .map((card) => card.path)
      .sort(),
    null,
    2,
  )}\n`
