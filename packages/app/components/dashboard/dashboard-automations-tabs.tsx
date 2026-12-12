import { DASHBOARD_AUTOMATIONS_TAB_ITEMS } from '@/constants/dashboard'
import type { DashboardAutomationsTabsProps } from '@/types/interfaces/dashboard-automations'
import { m } from '@repo/messages/paraglide/messages'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { useMemo } from 'react'

export function DashboardAutomationsTabs({ value }: DashboardAutomationsTabsProps) {
  const automationsTabItems = useMemo(() => DASHBOARD_AUTOMATIONS_TAB_ITEMS(), [])
  return (
    <PageTabs
      aria-label={m['dashboard.automationsTabs.automationsAndEvents']()}
      value={value}
      items={automationsTabItems}
    />
  )
}
