import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { TimePreset } from '@repo/api/types/types/ranges'
import type { DashboardListWindow } from '@/types/interfaces/dashboard-live'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { DEFAULT_PAGE_SIZE } from '@repo/ui/constants/lib'

export const DASHBOARD_LIST_LIMIT: number = 100

export const DASHBOARD_FIRST_ROWS: DashboardListWindow = { limit: DEFAULT_PAGE_SIZE, offset: 0 }

export const DASHBOARD_EMAIL_RANGE: TimePreset = TIME_RANGES.WEEK

export const DASHBOARD_EMAIL_TIME: TimeFilterValues = {
  range: DASHBOARD_EMAIL_RANGE,
  from: '',
  to: '',
}

export const DASHBOARD_AUDIENCE_RANGE: TimePreset = TIME_RANGES.ALL

export const DASHBOARD_AUDIENCE_TIME: TimeFilterValues = {
  range: DASHBOARD_AUDIENCE_RANGE,
  from: '',
  to: '',
}

export const DASHBOARD_LOG_RANGE: TimePreset = TIME_RANGES.ALL

export const DASHBOARD_LOG_TIME: TimeFilterValues = {
  range: DASHBOARD_LOG_RANGE,
  from: '',
  to: '',
}

export const DESIGN_SYSTEM_METRICS_DEFAULT_TIME: TimeFilterValues = {
  range: TIME_RANGES.MONTH,
  from: '',
  to: '',
}

export const DASHBOARD_SUPPRESSION_PAGE: number = 50

export const DASHBOARD_BROADCAST_TOPICS_LIMIT: number = 100

export const DASHBOARD_PEOPLE_AUDIENCES_LIMIT: number = 100

export const DASHBOARD_IMPORT_LIST_LIMIT: number = 10
