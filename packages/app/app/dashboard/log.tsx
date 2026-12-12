import { DashboardLog } from '@/components/dashboard/dashboard-log'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.LOG]?.())

export default function DashboardLogRoute() {
  return <DashboardLog />
}
