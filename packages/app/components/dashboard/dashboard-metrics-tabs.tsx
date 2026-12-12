import {
  DASHBOARD_METRICS_TAB_ITEMS,
  DASHBOARD_METRICS_TABS_LABEL,
} from '@/constants/dashboard-statistics'
import type { DashboardMetricsTabsProps } from '@/types/interfaces/dashboard-statistics'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { useMemo } from 'react'

export function DashboardMetricsTabs({ value }: DashboardMetricsTabsProps) {
  const metricsTabItems = useMemo(() => DASHBOARD_METRICS_TAB_ITEMS(), [])
  return (
    <PageTabs aria-label={DASHBOARD_METRICS_TABS_LABEL()} value={value} items={metricsTabItems} />
  )
}
