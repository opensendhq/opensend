import type { DashboardMetricsTabs } from '@/types/interfaces/dashboard-statistics'
import type { DashboardPeopleTabs } from '@/types/interfaces/dashboard-people'

export const DASHBOARD_PEOPLE_TABS: DashboardPeopleTabs = {
  AUDIENCES: 'audiences',
  CONTACTS: 'contacts',
  TOPICS: 'topics',
  PROPERTIES: 'properties',
}

export const DASHBOARD_PEOPLE_TAB_PARAM: string = 'tab'

export const DASHBOARD_METRICS_TABS: DashboardMetricsTabs = {
  METRICS: 'metrics',
  STATISTICS: 'statistics',
}

export const DASHBOARD_METRICS_TAB_PARAM: string = 'tab'
