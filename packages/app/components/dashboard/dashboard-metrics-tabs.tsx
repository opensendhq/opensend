import {
  DASHBOARD_METRICS_TAB_ITEMS,
  DASHBOARD_METRICS_TABS_LABEL,
} from '@/constants/dashboard-statistics'
import type { DashboardMetricsTabsProps } from '@/types/interfaces/dashboard-statistics'
import { PageTabs } from '@repo/ui/components/page-tabs'

export function DashboardMetricsTabs({ value }: DashboardMetricsTabsProps) {
  return (
    <PageTabs
      aria-label={DASHBOARD_METRICS_TABS_LABEL}
      value={value}
      items={DASHBOARD_METRICS_TAB_ITEMS}
    />
  )
}
