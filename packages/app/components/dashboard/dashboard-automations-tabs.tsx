import { DASHBOARD_AUTOMATIONS_TAB_ITEMS } from '@/constants/dashboard'
import type { DashboardAutomationsTabsProps } from '@/types/interfaces/dashboard-automations'
import { PageTabs } from '@repo/ui/components/page-tabs'

export function DashboardAutomationsTabs({ value }: DashboardAutomationsTabsProps) {
  return (
    <PageTabs
      aria-label="Automations and events"
      value={value}
      items={DASHBOARD_AUTOMATIONS_TAB_ITEMS}
    />
  )
}
