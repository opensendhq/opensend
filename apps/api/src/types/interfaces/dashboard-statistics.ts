import type { DashboardSuppressionReason } from '#api/types/types/dashboard-sets'
import type {
  DashboardRecipientOutcome,
  DashboardStatisticsKind,
} from '#api/types/types/dashboard-statistics'
import type { BucketGrainValue } from '#api/types/types/ranges'

export interface DashboardStatisticsKinds {
  TRANSACTIONAL: 'transactional'
  MARKETING: 'marketing'
}

export interface DashboardRecipientOutcomes {
  DELIVERED: 'delivered'
  SUPPRESSED: 'suppressed'
  FAILED: 'failed'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
}

export interface DashboardRecipientStanding {
  address: string | null
  outcome: DashboardRecipientOutcome | null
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

export interface DashboardStatisticsTools {
  now: () => number
  wait: (ms: number) => Promise<void>
}

export interface DashboardStatisticsKept<Answer> {
  until: number
  answer: Promise<Answer>
}

export interface DashboardStatisticsTally {
  starts: DashboardBucketStart[]
  at: number
  totals: DashboardStatisticsTotals
  buckets: Map<string, DashboardStatisticsBucket>
  kinds: Map<DashboardStatisticsKind, number>
  senders: Map<string, number>
}

export interface DashboardStatisticsPort {
  countsHere: boolean
  read: (workspaceId: string, query: DashboardStatisticsQuery) => Promise<DashboardStatisticsReading>
}
