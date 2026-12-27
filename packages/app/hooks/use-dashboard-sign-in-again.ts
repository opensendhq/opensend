import { dashboardSignInPath } from '@/lib/dashboard-session'
import { signOut } from '@repo/client/lib/sign-out'
import { useLocation, useNavigate } from 'react-router'

export function useDashboardSignInAgain(): () => void {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  return () => {
    void signOut().finally(() => {
      void navigate(dashboardSignInPath(`${pathname}${search}`), { replace: true })
    })
  }
}
