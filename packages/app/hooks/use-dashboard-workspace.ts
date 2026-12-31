import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useQuery } from '@tanstack/react-query'

export function useDashboardWorkspace(every: number | (() => number) = DASHBOARD_LIVE_MS.SLOW) {
  const api = useDashboard()
  return useQuery(api.workspace.get.queryOptions({}, { refetchInterval: every }))
}
