import {
  DASHBOARD_PLATFORM_BROADCAST_STREAM,
  DASHBOARD_PLATFORM_STREAM,
} from '#api/constants/dashboard-platform'
import type {
  DashboardStatisticsKinds,
  DashboardStatisticsTotals,
} from '#api/types/interfaces/dashboard-statistics'
import type { DashboardStatisticsKind } from '#api/types/types/dashboard-statistics'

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
