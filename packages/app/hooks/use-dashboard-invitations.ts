import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardInvitations(enabled: boolean = true) {
  const api = useDashboard()
  return useQuery(
    api.account.inspect.queryOptions({}, { enabled, refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
}
