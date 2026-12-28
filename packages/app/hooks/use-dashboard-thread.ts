import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'

export function useDashboardThread(id: string) {
  const api = useDashboard()
  const thread = useQuery(
    api.threads.get.queryOptions({ id }, { refetchInterval: DASHBOARD_LIVE_MS.STEADY }),
  )
  const inbox = useQuery(
    api.inboxes.get.queryOptions(
      { id: thread.data?.inboxId ?? '' },
      { enabled: thread.data !== undefined, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  return { thread, inbox }
}
