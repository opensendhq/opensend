import { DashboardReceivedEmail } from '@/components/dashboard/dashboard-received-email'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.RECEIVED_EMAIL]?.())

export default function DashboardReceivedEmailRoute() {
  return <DashboardReceivedEmail />
}
