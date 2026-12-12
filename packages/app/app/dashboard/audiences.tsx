import { DashboardAudiences } from '@/components/dashboard/dashboard-audiences'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.AUDIENCES]?.())

export default function DashboardAudiencesRoute() {
  return <DashboardAudiences />
}
