import type { SiteChangelogAreas, SiteChangelogFilters } from '@/types/interfaces/site-changelog'

export type SiteChangelogArea = SiteChangelogAreas[keyof SiteChangelogAreas]

export type SiteChangelogFilter = SiteChangelogFilters[keyof SiteChangelogFilters]
