import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardUntracked(): boolean {
  const api = useDashboard()
  const selfHosted = useDashboardServer().data?.selfHosted === true
  const sending = useQuery({ ...api.server.inspect.queryOptions({}), enabled: selfHosted })
  return sending.data?.running === DASHBOARD_SERVER_SENDINGS.OPENEMAIL
}
