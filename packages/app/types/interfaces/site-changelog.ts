import type {
  SiteChangelogArea,
  SiteChangelogFilter,
  SiteChangelogKind,
  SiteChangelogTrack,
} from '@/types/types/site-changelog'
import type { Icon } from '@phosphor-icons/react'

export interface SiteChangelogTracks {
  PLATFORM: 'platform'
  SDK: 'sdk'
  CLI: 'cli'
  PYTHON: 'python'
  RUBY: 'ruby'
  GO: 'go'
  PHP: 'php'
  LARAVEL: 'laravel'
  JAVA: 'java'
  DOTNET: 'dotnet'
  RUST: 'rust'
  SERVER: 'server'
}

export interface SiteChangelogKinds {
  BREAKING: 'breaking'
  NEW: 'new'
  IMPROVED: 'improved'
  FIXED: 'fixed'
}

export interface SiteChangelogAreas {
  EMAILS: 'emails'
  TEMPLATES: 'templates'
  BROADCASTS: 'broadcasts'
  AUDIENCES: 'audiences'
  AUTOMATIONS: 'automations'
  AGENTS: 'agents'
  DEVELOPERS: 'developers'
  OPERATIONS: 'operations'
  HOSTING: 'hosting'
  SITE: 'site'
}

export interface SiteChangelogFilters extends SiteChangelogAreas {
  ALL: 'all'
}

export interface SiteChangelogAreaDetail {
  label: () => string
  icon: Icon
}

export interface SiteChangelogKindDetail {
  label: () => string
  mark: string
}

export interface SiteChangelogChange {
  kind: SiteChangelogKind
  area?: SiteChangelogArea
  lead: () => string
  line: () => string
  to?: string
  more?: () => string
}

export interface SiteChangelogRelease {
  date: string
  version?: string
  published?: string
  title: () => string
  summary?: () => string
  changes: SiteChangelogChange[]
}

export interface SiteReleaseFact {
  version: string
  published: string
}

export interface SiteChangelogTrackDetail {
  track: SiteChangelogTrack
  path: string
  feed: string
  docs: string
  install: string | null
  icon: Icon
  label: () => string
  title: () => string
  lead: () => string
  rest: (published: boolean) => string
  description: (published: boolean) => string
  status: (published: boolean) => string
  feedTitle: () => string
  subject: string | null
  version: string | null
  releases: SiteChangelogRelease[]
}

export interface SiteChangelogGroup {
  kind: SiteChangelogKind
  changes: SiteChangelogChange[]
}

export interface SiteChangelogFeedItem {
  title: string
  link: string
  day: string
  category: string
  html: string
}

export interface SiteChangelogAreaChoice {
  track: SiteChangelogTrack
  area: SiteChangelogFilter
}

export interface SiteChangelogProblems {
  empty: string
  anchors: string
  newest: (version: string) => string
  day: (anchor: string) => string
  published: (anchor: string) => string
  unpublished: (anchor: string) => string
  early: (anchor: string) => string
  version: (anchor: string) => string
  order: (anchor: string) => string
  climb: (anchor: string) => string
  changes: (anchor: string) => string
  title: (anchor: string) => string
  area: (anchor: string) => string
  emDash: (anchor: string) => string
  target: (target: string) => string
  label: (target: string) => string
}

export interface SiteChangelogTracksProps {
  track: SiteChangelogTrack
}

export interface SiteChangelogPlateProps {
  detail: SiteChangelogTrackDetail
}

export interface SiteChangelogPulseShape {
  days: SiteChangelogRelease[]
  pitch: number
  square: number
}

export interface SiteChangelogPulseProps {
  detail: SiteChangelogTrackDetail
}

export interface SiteChangelogToolbarProps {
  detail: SiteChangelogTrackDetail
  area: SiteChangelogFilter
  onArea: (area: SiteChangelogFilter) => void
}

export interface SiteChangelogListProps {
  detail: SiteChangelogTrackDetail
  area: SiteChangelogFilter
  onArea: (area: SiteChangelogFilter) => void
}

export interface SiteChangelogReleaseProps {
  detail: SiteChangelogTrackDetail
  release: SiteChangelogRelease
  latest: boolean
}

export interface SiteChangelogGroupProps {
  group: SiteChangelogGroup
}

export interface SiteChangelogEndProps {
  detail: SiteChangelogTrackDetail
}
