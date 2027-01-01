import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardServer() {
  const api = useDashboard()
  return useQuery(
    api.server.get.queryOptions(
      {},
      { refetchInterval: ({ state }) => state.data?.selfHosted === true && DASHBOARD_LIVE_MS.SLOW },
    ),
  )
}
