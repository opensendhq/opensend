import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardServer() {
  const api = useDashboard()
  return useQuery(api.server.get.queryOptions({}))
}
