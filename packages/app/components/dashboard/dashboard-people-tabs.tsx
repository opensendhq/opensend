import { DASHBOARD_PEOPLE_TAB_ITEMS } from '@/constants/dashboard-people'
import type { DashboardPeopleTabsProps } from '@/types/interfaces/dashboard-people'
import { PageTabs } from '@repo/ui/components/page-tabs'

export function DashboardPeopleTabs({ value }: DashboardPeopleTabsProps) {
  return <PageTabs aria-label="Audiences and contacts" value={value} items={DASHBOARD_PEOPLE_TAB_ITEMS} />
}
