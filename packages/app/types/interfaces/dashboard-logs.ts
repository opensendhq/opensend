import type { DashboardScreen } from '@/types/types/dashboard'
import type { DashboardApiLog } from '@/types/types/dashboard-api'

export interface DashboardLogTitleProps {
  log: DashboardApiLog | undefined
}

export interface DashboardLogReasonProps {
  error: NonNullable<DashboardApiLog['error']>
  columns?: number
}

export interface DashboardLogParams {
  KEY: 'key'
  RESOURCE: 'resource'
}

export interface DashboardLogTarget {
  screen: DashboardScreen
  label: () => string
  detail: boolean
}
