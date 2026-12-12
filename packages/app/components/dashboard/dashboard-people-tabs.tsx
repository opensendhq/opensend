import { DASHBOARD_PEOPLE_TAB_ITEMS } from '@/constants/dashboard-people'
import type { DashboardPeopleTabsProps } from '@/types/interfaces/dashboard-people'
import { m } from '@repo/messages/paraglide/messages'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { useMemo } from 'react'

export function DashboardPeopleTabs({ value }: DashboardPeopleTabsProps) {
  const peopleTabItems = useMemo(() => DASHBOARD_PEOPLE_TAB_ITEMS(), [])
  return <PageTabs aria-label={m['dashboard.peopleTabs.audiencesAndContacts']()} value={value} items={peopleTabItems} />
}
