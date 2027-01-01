import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'

export function useDashboardUntracked(): string | null {
  const way = useDashboardServerWay()
  return way && !way.tracks ? way.name : null
}
