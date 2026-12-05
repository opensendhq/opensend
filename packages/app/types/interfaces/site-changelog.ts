import type { SiteChangelogArea } from '@/types/types/site-changelog'
import type { Icon } from '@phosphor-icons/react'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export interface SiteChangelogAreas {
  EMAILS: 'emails'
  TEMPLATES: 'templates'
  BROADCASTS: 'broadcasts'
  AUDIENCES: 'audiences'
  AUTOMATIONS: 'automations'
  AGENTS: 'agents'
  DEVELOPERS: 'developers'
  OPERATIONS: 'operations'
}

export interface SiteChangelogFilters extends SiteChangelogAreas {
  ALL: 'all'
}

export interface SiteChangelogAreaDetail {
  label: () => string
  icon: Icon
  tone: FeatureTone
}

export interface SiteChangelogEntry {
  id: string
  date: string
  area: SiteChangelogArea
  title: () => string
  line: () => string
  more?: () => string
  to?: string
}

export interface SiteChangelogDay {
  date: string
  entries: SiteChangelogEntry[]
}

export interface SiteChangelogDayProps {
  day: SiteChangelogDay
}
