import { DashboardMetricsEvents } from '@/components/dashboard/dashboard-metrics-events'
import { DashboardStatistics } from '@/components/dashboard/dashboard-statistics'
import { DASHBOARD_METRICS_TAB_PARAM, DASHBOARD_METRICS_TABS } from '@/constants/dashboard-statistics'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { valuesOf } from '@repo/api/constants/sets'

export function DashboardMetrics() {
  const [tab] = useDashboardFilter(
    DASHBOARD_METRICS_TAB_PARAM,
    DASHBOARD_METRICS_TABS.METRICS,
    valuesOf(DASHBOARD_METRICS_TABS),
  )

  if (tab === DASHBOARD_METRICS_TABS.STATISTICS) return <DashboardStatistics />
  return <DashboardMetricsEvents />
}
