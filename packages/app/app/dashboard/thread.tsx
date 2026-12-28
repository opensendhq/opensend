import { DashboardThread } from '@/components/dashboard/dashboard-thread'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.THREAD]?.())

export default function DashboardThreadRoute() {
  return <DashboardThread />
}
