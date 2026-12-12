import { DashboardInvitation } from '@/components/dashboard/dashboard-invitation'
import { DASHBOARD_INVITATION_TITLE } from '@/constants/dashboard-sign-in'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_INVITATION_TITLE())

export default function DashboardInvitationRoute() {
  return <DashboardInvitation />
}
