import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function useDashboardInbox() {
  const { id = '' } = useParams()
  const api = useDashboard()
  const inbox = useQuery(
    api.inboxes.get.queryOptions({ id }, { refetchInterval: DASHBOARD_LIVE_MS.STEADY }),
  )
  return { id, inbox }
}
