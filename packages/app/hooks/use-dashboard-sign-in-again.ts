import { dashboardSignInPath } from '@/lib/dashboard-session'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'

export function useDashboardSignInAgain(): () => void {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  return () => {
    void dashboardAuth.signOut().finally(() => {
      queryClient.clear()
      void navigate(dashboardSignInPath(`${pathname}${search}`), { replace: true })
    })
  }
}
