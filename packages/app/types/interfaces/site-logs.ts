import type { DashboardLog } from '@/types/interfaces/dashboard'
import type { SiteLogsFilter } from '@/types/types/site-logs'
import type { Icon } from '@phosphor-icons/react'
import type { DashboardLogOutcome } from '@repo/api/types/types/dashboard-sets'

export interface SiteLogsFilters {
  KEY: 'key'
  OUTCOME: 'outcome'
  OBJECT: 'object'
  TOOL: 'tool'
}

export interface SiteLogsEntry extends Omit<DashboardLog, 'duration' | 'time'> {
  durationMs: number
  key: string
  outcome: DashboardLogOutcome
  touched?: string
}

export interface SiteLogsChip {
  icon: Icon
  label: () => string
  value: () => string
}

export interface SiteLogsFilteredProps {
  filter: SiteLogsFilter
}
