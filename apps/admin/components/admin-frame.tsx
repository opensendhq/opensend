import { AdminOutOfReach } from '@/components/admin-out-of-reach'
import { AdminShell } from '@/components/admin-shell'
import { useAdminSession } from '@/hooks/use-admin-session'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { WarningCircle } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { Navigate, Outlet } from 'react-router'

export function AdminFrame() {
  const session = useAdminSession()

  if (session.isPending) return <DashboardHydrateFallback />
  if (session.isError && !session.data) {
    return (
      <AdminOutOfReach message={adminReachText(session.error)} onRetry={() => session.refetch()} />
    )
  }
  if (!session.data.admin) return <Navigate to={ADMIN_APP_PATHS.SIGN_IN} replace />

  return (
    <AdminShell
      admin={session.data.admin}
      notice={
        session.isError ? (
          <Notice tone="warn" icon={WarningCircle}>
            <span>
              {m['admin.reach.stale']()} {adminReachText(session.error)}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={() => void session.refetch()}>
              {m['admin.reach.retry']()}
            </Button>
          </Notice>
        ) : null
      }
    >
      <Outlet />
    </AdminShell>
  )
}
