import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardMembers() {
  const api = useDashboard()
  return useQuery(
    api.members.list.queryOptions(
      { limit: DASHBOARD_LIST_LIMIT },
      { refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
}
