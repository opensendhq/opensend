import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { dashboardServerWayOf } from '@/lib/dashboard-server-way'
import type { DashboardServerWay } from '@/types/interfaces/dashboard-server'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardServerWay(): DashboardServerWay | null {
  const api = useDashboard()
  const selfHosted = useDashboardServer().data?.selfHosted === true
  const sending = useQuery({ ...api.server.inspect.queryOptions({}), enabled: selfHosted })
  return dashboardServerWayOf(sending.data)
}
