import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardServerInspect() {
  const api = useDashboard()
  const selfHosted = useDashboardServer().data?.selfHosted === true
  return useQuery(
    api.server.inspect.queryOptions(
      {},
      { enabled: selfHosted, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
}
