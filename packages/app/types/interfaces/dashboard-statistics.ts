import type {
  DashboardMetricsTab,
  DashboardStatisticsCount,
  DashboardStatisticsTotals,
} from '@/types/types/dashboard-statistics'
import type { RankedRow, StackRow, StackSeries } from '@repo/ui/types/types/analytics'

export interface DashboardMetricsTabs {
  METRICS: 'metrics'
  STATISTICS: 'statistics'
}

export interface DashboardMetricsTabsProps {
  value: DashboardMetricsTab
}

export interface DashboardStatisticsTile {
  id: string
  label: string
  value: string
  detail: string
}

export interface DashboardStatisticsView {
  tiles: DashboardStatisticsTile[]
  series: StackSeries[]
  rows: StackRow[]
  kinds: RankedRow[]
  senders: RankedRow[]
  suppressed: RankedRow[]
}

export interface DashboardStatisticsSeriesEntry {
  id: DashboardStatisticsCount
  label: () => string
  color?: StackSeries['color']
}

export interface DashboardStatisticsTileEntry {
  id: DashboardStatisticsCount
  label: () => string
  detail: (totals: DashboardStatisticsTotals) => string
}
