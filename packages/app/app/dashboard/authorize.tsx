import { DashboardAuthorize } from '@/components/dashboard/dashboard-authorize'
import { DASHBOARD_AUTHORIZE_TITLE } from '@/constants/dashboard-authorize'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_AUTHORIZE_TITLE())

export default function DashboardAuthorizeRoute() {
  return <DashboardAuthorize />
}
