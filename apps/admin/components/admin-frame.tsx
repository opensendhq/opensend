import { AdminOutOfReach } from '@/components/admin-out-of-reach'
import { AdminShell } from '@/components/admin-shell'
import { useAdminSession } from '@/hooks/use-admin-session'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { Navigate, Outlet } from 'react-router'

export function AdminFrame() {
  const session = useAdminSession()

  if (session.isPending) return <DashboardHydrateFallback />
  if (session.isError) {
    return (
      <AdminOutOfReach message={adminReachText(session.error)} onRetry={() => session.refetch()} />
    )
  }
  if (!session.data.admin) return <Navigate to={ADMIN_APP_PATHS.SIGN_IN} replace />

  return (
    <AdminShell admin={session.data.admin}>
      <Outlet />
    </AdminShell>
  )
}
