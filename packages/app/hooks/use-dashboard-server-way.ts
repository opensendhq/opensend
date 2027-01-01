import { useDashboardServerInspect } from '@/hooks/use-dashboard-server-inspect'
import { dashboardServerWayOf } from '@/lib/dashboard-server-way'
import type { DashboardServerWay } from '@/types/interfaces/dashboard-server'

export function useDashboardServerWay(): DashboardServerWay | null {
  return dashboardServerWayOf(useDashboardServerInspect().data)
}
