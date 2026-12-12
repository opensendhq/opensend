import { DashboardSuppressed } from '@/components/dashboard/dashboard-suppressed'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SUPPRESSED]?.())

export default function DashboardSuppressedRoute() {
  return <DashboardSuppressed />
}
