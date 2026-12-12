import { DashboardSignIn } from '@/components/dashboard/dashboard-sign-in'
import { DASHBOARD_SIGN_IN_TITLE } from '@/constants/dashboard-sign-in'
import { useDashboardSetupRedirect } from '@/hooks/use-dashboard-setup-redirect'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_SIGN_IN_TITLE())

export default function DashboardSignInRoute() {
  useDashboardSetupRedirect()
  return <DashboardSignIn />
}
