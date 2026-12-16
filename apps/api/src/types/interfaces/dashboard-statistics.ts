import type { DashboardSuppressionReason } from '#api/types/types/dashboard-sets'
import type { DashboardStatisticsKind } from '#api/types/types/dashboard-statistics'
import type { BucketGrainValue } from '#api/types/types/ranges'

export interface DashboardStatisticsKinds {
  TRANSACTIONAL: 'transactional'
  MARKETING: 'marketing'
}

export interface DashboardStatisticsPeriod {
  since: number
  until: number
}

export interface DashboardStatisticsQuery extends DashboardStatisticsPeriod {
  grain: BucketGrainValue
  sender?: string
  recipient?: string
  tags?: string[]
  timezone?: string
}

export interface DashboardCalendarDay {
  year: number
  month: number
  day: number
}

export interface DashboardBucketStart {
  at: number
  key: string
}

export interface DashboardStatisticsCounts {
  sent: number
  delivered: number
  bounced: number
  complained: number
  failed: number
}

export interface DashboardStatisticsTotals extends DashboardStatisticsCounts {
  recipients: number
  uncertain: number
  pending: number
}

export interface DashboardStatisticsBucket extends DashboardStatisticsCounts {
  key: string
}

export interface DashboardStatisticsKindCount {
  kind: DashboardStatisticsKind
  sent: number
}

export interface DashboardStatisticsSender {
  address: string
  sent: number
}

export interface DashboardStatisticsSuppressed {
  reason: DashboardSuppressionReason
  addresses: number
}

export interface DashboardStatisticsReading {
  timezone: string | null
  totals: DashboardStatisticsTotals
  buckets: DashboardStatisticsBucket[]
  kinds: DashboardStatisticsKindCount[]
  senders: DashboardStatisticsSender[]
  suppressed: DashboardStatisticsSuppressed[]
}

export interface DashboardStatisticsPort {
  read: (workspaceId: string, query: DashboardStatisticsQuery) => Promise<DashboardStatisticsReading>
}
