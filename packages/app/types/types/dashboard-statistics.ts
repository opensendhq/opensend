import type { DashboardMetricsTabs } from '@/types/interfaces/dashboard-statistics'
import type { DashboardApiStatistics } from '@/types/types/dashboard-api'

export type DashboardStatisticsTotals = DashboardApiStatistics['totals']

export type DashboardStatisticsPoint = DashboardApiStatistics['series'][number]

export type DashboardStatisticsCount = Exclude<keyof DashboardStatisticsPoint, 'start'>

export type DashboardMetricsTab = DashboardMetricsTabs[keyof DashboardMetricsTabs]
