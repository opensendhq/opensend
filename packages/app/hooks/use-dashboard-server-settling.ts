import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboardServerInspect } from '@/hooks/use-dashboard-server-inspect'

export function useDashboardServerSettling(): boolean {
  const server = useDashboardServer()
  const sending = useDashboardServerInspect()
  const asking = server.data?.selfHosted === true ? sending : server
  return asking.isPending && asking.failureCount === 0
}
