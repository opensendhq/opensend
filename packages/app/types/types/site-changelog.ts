import type {
  SiteChangelogAreas,
  SiteChangelogFilters,
  SiteChangelogKinds,
  SiteChangelogTracks,
} from '@/types/interfaces/site-changelog'

export type SiteChangelogArea = SiteChangelogAreas[keyof SiteChangelogAreas]

export type SiteChangelogFilter = SiteChangelogFilters[keyof SiteChangelogFilters]

export type SiteChangelogKind = SiteChangelogKinds[keyof SiteChangelogKinds]

export type SiteChangelogTrack = SiteChangelogTracks[keyof SiteChangelogTracks]
