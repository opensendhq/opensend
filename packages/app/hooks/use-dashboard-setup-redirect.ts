import { APP_PATHS } from '@repo/api/constants/app-paths'
import { signInOptions } from '@repo/client/lib/dashboard-auth'
import { setupRead } from '@repo/client/lib/dashboard-setup'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'

export function useDashboardSetupRedirect(): void {
  const navigate = useNavigate()
  const options = useQuery({ queryKey: ['dashboard', 'sign-in-options'], queryFn: signInOptions })
  const setup = useQuery({
    queryKey: ['dashboard', 'setup'],
    queryFn: setupRead,
    enabled: options.data?.password === true,
    retry: false,
    refetchOnWindowFocus: false,
  })
  const needed = setup.data?.needed === true

  useEffect(() => {
    if (needed) void navigate(APP_PATHS.DASHBOARD_SETUP, { replace: true })
  }, [needed, navigate])
}
