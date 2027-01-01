import type { DashboardBroadcastWaitingProps } from '@/types/interfaces/dashboard-studio'
import { DASHBOARD_BROADCAST_PAUSE_REASONS } from '@repo/api/constants/dashboard-sets'
import { DashboardLimitNotice } from '@/components/dashboard/dashboard-limit-notice'
import { broadcastWaitHint } from '@/constants/dashboard-broadcast-lists'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardBroadcastWaitLine } from '@/lib/dashboard-usage'
import { Notice } from '@repo/ui/components/notice'
import { Warning } from '@phosphor-icons/react'

export function DashboardBroadcastWaiting({ reason, detail }: DashboardBroadcastWaitingProps) {
  const workspace = useDashboardWorkspace().data
  const hint = broadcastWaitHint(reason, detail)
  if (reason === DASHBOARD_BROADCAST_PAUSE_REASONS.LIMIT) {
    return (
      <DashboardLimitNotice>
        {workspace ? dashboardBroadcastWaitLine(workspace) : hint}
      </DashboardLimitNotice>
    )
  }
  return (
    <Notice tone="warn" icon={Warning}>
      {hint}
    </Notice>
  )
}
