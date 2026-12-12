import { DashboardPasswordReset } from '@/components/dashboard/dashboard-password-reset'
import { DASHBOARD_PASSWORD_RESET_TITLE } from '@/constants/dashboard-password-reset'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PASSWORD_RESET_TITLE())

export default function DashboardPasswordResetRoute() {
  return <DashboardPasswordReset />
}
