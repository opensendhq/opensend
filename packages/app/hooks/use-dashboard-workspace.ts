import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useQuery } from '@tanstack/react-query'

export function useDashboardWorkspace() {
  const api = useDashboard()
  return useQuery(api.workspace.get.queryOptions({}, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }))
}
