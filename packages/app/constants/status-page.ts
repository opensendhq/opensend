import type { StatusPageImpacts } from '@/types/interfaces/status-page'
import type { StatusPageImpact } from '@/types/types/status-page'

export const STATUS_PAGE_IMPACTS: StatusPageImpacts = {
  OPERATIONAL: 'operational',
  DEGRADED_PERFORMANCE: 'degraded_performance',
  PARTIAL_OUTAGE: 'partial_outage',
  FULL_OUTAGE: 'full_outage',
}

export const STATUS_PAGE_OUTAGES: StatusPageImpact[] = [
  STATUS_PAGE_IMPACTS.PARTIAL_OUTAGE,
  STATUS_PAGE_IMPACTS.FULL_OUTAGE,
]

export const STATUS_PAGE_QUERY_KEY: string[] = ['status-page-summary']

export const STATUS_PAGE_REFRESH_MS: number = 60_000

export const STATUS_PAGE_TIMEOUT_MS: number = 5000

export const STATUS_PAGE_LINK_PROTOCOL: string = 'https:'
