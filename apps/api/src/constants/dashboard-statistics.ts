import {
  DASHBOARD_PLATFORM_BROADCAST_STREAM,
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_STREAM,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_EMAIL_STATUSES } from '#api/constants/dashboard-sets'
import type {
  DashboardRecipientOutcomes,
  DashboardStatisticsKinds,
  DashboardStatisticsTotals,
} from '#api/types/interfaces/dashboard-statistics'
import type { DashboardEmailStatus } from '#api/types/types/dashboard-sets'
import type {
  DashboardRecipientOutcome,
  DashboardStatisticsKind,
} from '#api/types/types/dashboard-statistics'

export const DASHBOARD_STATISTICS_KINDS: DashboardStatisticsKinds = {
  TRANSACTIONAL: 'transactional',
  MARKETING: 'marketing',
}

export const DASHBOARD_STATISTICS_STREAM_KINDS: Record<string, DashboardStatisticsKind> = {
  [DASHBOARD_PLATFORM_STREAM]: DASHBOARD_STATISTICS_KINDS.TRANSACTIONAL,
  [DASHBOARD_PLATFORM_BROADCAST_STREAM]: DASHBOARD_STATISTICS_KINDS.MARKETING,
}

export const DASHBOARD_STATISTICS_DAYS_MAX: number = 365

export const DASHBOARD_STATISTICS_POINTS_MAX: number = 1440

export const DASHBOARD_STATISTICS_HOURS_A_DAY: number = 24

export const DASHBOARD_STATISTICS_HOUR_DAYS_MAX: number =
  DASHBOARD_STATISTICS_POINTS_MAX / DASHBOARD_STATISTICS_HOURS_A_DAY

export const DASHBOARD_STATISTICS_OFFSET_MINUTES: number = 0

export const DASHBOARD_STATISTICS_ADDRESS_MAX: number = 254

export const DASHBOARD_STATISTICS_TAG_MAX: number = 330

export const DASHBOARD_STATISTICS_TAG: RegExp = /^[A-Za-z0-9_-]{1,256}(?::[A-Za-z0-9_-]{1,256})?$/

export const DASHBOARD_STATISTICS_TAG_SEPARATOR: string = ':'

export const DASHBOARD_STATISTICS_TAG_MESSAGE: string =
  'A tag is a name, or a name and its value as name:value, in letters, digits, _ and -, and several tags are separated by commas, 10 at most.'

export const DASHBOARD_STATISTICS_PERIOD_MESSAGE: string = `from: statistics cover ${DASHBOARD_STATISTICS_DAYS_MAX} days at most, the longest period the sending platform answers.`

export const DASHBOARD_STATISTICS_POINTS_MESSAGE: string = `grain: a series holds ${DASHBOARD_STATISTICS_POINTS_MAX} points at most, so \`minute\` takes a period of one day and \`hour\` one of ${DASHBOARD_STATISTICS_HOUR_DAYS_MAX} days at most.`

export const DASHBOARD_STATISTICS_NO_TOTALS: DashboardStatisticsTotals = {
  sent: 0,
  recipients: 0,
  delivered: 0,
  bounced: 0,
  complained: 0,
  failed: 0,
  uncertain: 0,
  pending: 0,
}

export const DASHBOARD_STATISTICS_TAGS_MAX: number = 10

export const DASHBOARD_STATISTICS_TAG_LIST_SEPARATOR: string = ','

export const DASHBOARD_STATISTICS_TAG_LIST_MAX: number =
  DASHBOARD_STATISTICS_TAGS_MAX * (DASHBOARD_STATISTICS_TAG_MAX + 2)

export const DASHBOARD_STATISTICS_TIMEZONE_MAX: number = 64

export const DASHBOARD_STATISTICS_ZONE_OFFSET: RegExp = /^[+-]?\d/

export const DASHBOARD_STATISTICS_TIMEZONE_MESSAGE: string =
  'timezone takes the name of a time zone, such as Europe/Berlin, and not an offset such as +05:30.'

export const DASHBOARD_STATISTICS_TAGS_ONE_AT_A_TIME: string =
  'This sending platform narrows statistics by one tag at a time. Ask for one tag, or update the engine of this server.'

export const DASHBOARD_RECIPIENT_OUTCOMES: DashboardRecipientOutcomes = {
  DELIVERED: 'delivered',
  SUPPRESSED: 'suppressed',
  FAILED: 'failed',
  BOUNCED: 'bounced',
  COMPLAINED: 'complained',
}

export const DASHBOARD_OUTCOME_RANK: Record<DashboardRecipientOutcome, number> = {
  [DASHBOARD_RECIPIENT_OUTCOMES.DELIVERED]: 1,
  [DASHBOARD_RECIPIENT_OUTCOMES.SUPPRESSED]: 2,
  [DASHBOARD_RECIPIENT_OUTCOMES.FAILED]: 3,
  [DASHBOARD_RECIPIENT_OUTCOMES.BOUNCED]: 4,
  [DASHBOARD_RECIPIENT_OUTCOMES.COMPLAINED]: 5,
}

export const DASHBOARD_OUTCOMES_WORST_FIRST: readonly DashboardRecipientOutcome[] = [
  DASHBOARD_RECIPIENT_OUTCOMES.COMPLAINED,
  DASHBOARD_RECIPIENT_OUTCOMES.BOUNCED,
  DASHBOARD_RECIPIENT_OUTCOMES.FAILED,
  DASHBOARD_RECIPIENT_OUTCOMES.DELIVERED,
]

export const DASHBOARD_OUTCOME_OF_EVENT: Record<string, DashboardRecipientOutcome> = {
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED]: DASHBOARD_RECIPIENT_OUTCOMES.DELIVERED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED]: DASHBOARD_RECIPIENT_OUTCOMES.SUPPRESSED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED]: DASHBOARD_RECIPIENT_OUTCOMES.FAILED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED]: DASHBOARD_RECIPIENT_OUTCOMES.BOUNCED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED]: DASHBOARD_RECIPIENT_OUTCOMES.COMPLAINED,
}

export const DASHBOARD_OUTCOME_OF_STATUS: Partial<
  Record<DashboardEmailStatus, DashboardRecipientOutcome>
> = {
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: DASHBOARD_RECIPIENT_OUTCOMES.DELIVERED,
  [DASHBOARD_EMAIL_STATUSES.OPENED]: DASHBOARD_RECIPIENT_OUTCOMES.DELIVERED,
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: DASHBOARD_RECIPIENT_OUTCOMES.DELIVERED,
  [DASHBOARD_EMAIL_STATUSES.FAILED]: DASHBOARD_RECIPIENT_OUTCOMES.FAILED,
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: DASHBOARD_RECIPIENT_OUTCOMES.BOUNCED,
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: DASHBOARD_RECIPIENT_OUTCOMES.COMPLAINED,
}

export const DASHBOARD_STATISTICS_LOG_SCOPE: string = 'statistics'

export const DASHBOARD_STATISTICS_ROWS_AT_ONCE: number = 1000

export const DASHBOARD_STATISTICS_SENDERS_MAX: number = 8

export const DASHBOARD_STATISTICS_REST: number = 20

export const DASHBOARD_STATISTICS_KEPT_MS_MAX: number = 300_000

export const DASHBOARD_STATISTICS_KEPT_MAX: number = 200

export const DASHBOARD_STATISTICS_LISTED_MS: number = 60_000

export const DASHBOARD_STATISTICS_LISTED_MAX: number = 20_000

export const DASHBOARD_STATISTICS_LISTED_PATIENCE_MS: number = 5_000

export const DASHBOARD_STATISTICS_LISTED_KEY: string = 'listed'
