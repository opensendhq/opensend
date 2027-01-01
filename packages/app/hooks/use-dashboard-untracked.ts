import { useDashboardServerInspect } from '@/hooks/use-dashboard-server-inspect'
import { dashboardUntrackedBy } from '@/lib/dashboard-server-way'

export function useDashboardUntracked(): string | null {
  return dashboardUntrackedBy(useDashboardServerInspect().data)
}
