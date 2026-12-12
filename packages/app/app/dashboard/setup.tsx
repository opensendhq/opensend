import { DashboardSetup } from '@/components/dashboard/dashboard-setup'
import { DASHBOARD_SETUP_TITLE } from '@/constants/dashboard-setup'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_SETUP_TITLE())

export default function DashboardSetupRoute() {
  return <DashboardSetup />
}
