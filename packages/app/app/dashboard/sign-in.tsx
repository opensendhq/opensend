import { DashboardSignIn } from '@/components/dashboard/dashboard-sign-in'
import { DASHBOARD_SIGN_IN_TITLE } from '@/constants/dashboard-sign-in'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_SIGN_IN_TITLE)

export default function DashboardSignInRoute() {
  return <DashboardSignIn />
}
