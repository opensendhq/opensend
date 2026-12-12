import { DashboardEmail } from '@/components/dashboard/dashboard-email'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.EMAIL]?.())

export default function DashboardEmailRoute() {
  return <DashboardEmail />
}
