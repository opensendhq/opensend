import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import { signOut } from '@repo/client/lib/sign-out'
import { useNavigate } from 'react-router'

export function useDashboardLeave(): () => void {
  const navigate = useNavigate()

  return () => {
    void signOut().finally(() => {
      chooseWorkspace(null)
      void navigate(dashboardSignInPath(), { replace: true })
    })
  }
}
