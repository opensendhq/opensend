import type { StatusPageImpact } from '@/types/types/status-page'
import type { StatusState } from '@repo/ui/types/interfaces/status'

export interface StatusPageImpacts {
  OPERATIONAL: 'operational'
  DEGRADED_PERFORMANCE: 'degraded_performance'
  PARTIAL_OUTAGE: 'partial_outage'
  FULL_OUTAGE: 'full_outage'
}

export interface StatusPageEntry {
  id: string
  name: string
  url: string
  impact: StatusPageImpact | null
  startsAt: string | null
}

export interface StatusPageSummary {
  incidents: StatusPageEntry[]
  maintenances: StatusPageEntry[]
  scheduled: StatusPageEntry[]
}

export interface StatusPageRow {
  entry: StatusPageEntry
  word: () => string
  state: StatusState
}
