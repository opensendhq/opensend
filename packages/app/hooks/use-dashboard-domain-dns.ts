import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardDomainDns(id: string, enabled = true) {
  const api = useDashboard()
  return useQuery(
    api.domains.dns.queryOptions({ id }, { enabled, refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
}
