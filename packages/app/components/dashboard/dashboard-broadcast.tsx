import { DashboardBroadcastReport } from '@/components/dashboard/dashboard-broadcast-report'
import { DashboardBroadcastStudio } from '@/components/dashboard/dashboard-broadcast-studio'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_LIST_LIMIT, DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import {
  DASHBOARD_BROADCAST_MISSING,
  DASHBOARD_BROADCAST_REPORT_DESCRIPTION,
  DASHBOARD_BROADCAST_REPORT_EYEBROW,
} from '@/constants/dashboard-studio'
import { broadcastPace } from '@/lib/dashboard-live'
import { audienceOptionOf, broadcastEditable } from '@/lib/dashboard-rows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function DashboardBroadcast() {
  const { id = '' } = useParams()
  const api = useDashboard()
  const broadcast = useQuery(
    api.broadcasts.get.queryOptions(
      { id },
      {
        refetchInterval: (query) =>
          broadcastPace(query.state.data ? [query.state.data.status] : []),
      },
    ),
  )
  const audiences = useQuery(api.audiences.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const data = broadcast.data

  if (broadcast.isError && !data) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_BROADCAST_REPORT_EYEBROW()}
        description={DASHBOARD_BROADCAST_MISSING()}
        backHref={dashboardPath(DASHBOARD_SCREENS.BROADCASTS)}
        onRetry={() => void broadcast.refetch()}
      />
    )
  }

  if (!data) {
    return (
      <ShellPage
        eyebrow={DASHBOARD_BROADCAST_REPORT_EYEBROW()}
        description={DASHBOARD_BROADCAST_REPORT_DESCRIPTION()}
        title={DASHBOARD_LOADING_TITLE()}
      >
        {null}
      </ShellPage>
    )
  }

  if (!broadcastEditable(data)) return <DashboardBroadcastReport broadcast={data} />

  return (
    <DashboardBroadcastStudio
      key={data.id}
      broadcast={data}
      audiences={(audiences.data?.data ?? []).map(audienceOptionOf)}
    />
  )
}
