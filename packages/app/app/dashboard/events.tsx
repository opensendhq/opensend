import { DashboardEvents } from '@/components/dashboard/dashboard-events'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.EVENTS]?.())

export default function DashboardEventsRoute() {
  return <DashboardEvents />
}
