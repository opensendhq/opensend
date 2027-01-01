import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'

export function useDashboardBroadcastRefuser(): string | null {
  const way = useDashboardServerWay()
  return way && !way.broadcasts ? way.name : null
}
