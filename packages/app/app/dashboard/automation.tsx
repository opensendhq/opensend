import { DashboardAutomation } from '@/components/dashboard/dashboard-automation'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.AUTOMATION]?.())

export default function DashboardAutomationRoute() {
  return <DashboardAutomation />
}
