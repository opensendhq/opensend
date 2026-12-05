import type { DashboardScreen } from '@/types/types/dashboard'

export interface DashboardLogParams {
  KEY: 'key'
  RESOURCE: 'resource'
}

export interface DashboardLogTarget {
  screen: DashboardScreen
  label: string
  detail: boolean
}
