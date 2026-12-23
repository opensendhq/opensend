import { DashboardInvitation } from '@/components/dashboard/dashboard-invitation'
import { DashboardInvitations } from '@/components/dashboard/dashboard-invitations'
import { DASHBOARD_INVITATION_TITLE } from '@/constants/dashboard-sign-in'
import { dashboardMeta } from '@/lib/dashboard-meta'
import { DASHBOARD_INVITATION_TOKEN_PARAM } from '@repo/api/constants/dashboard-auth'
import { DashboardProvider } from '@repo/client/providers/dashboard-provider'
import { useSearchParams } from 'react-router'

export const meta = () => dashboardMeta(DASHBOARD_INVITATION_TITLE())

export default function DashboardInvitationRoute() {
  const [params] = useSearchParams()

  return params.has(DASHBOARD_INVITATION_TOKEN_PARAM) ? (
    <DashboardInvitation />
  ) : (
    <DashboardProvider>
      <DashboardInvitations />
    </DashboardProvider>
  )
}
