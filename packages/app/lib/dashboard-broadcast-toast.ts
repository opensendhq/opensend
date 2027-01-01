import {
  DASHBOARD_BROADCAST_SCHEDULED_TITLE,
  DASHBOARD_BROADCAST_SEND_FAILED_TITLE,
  DASHBOARD_BROADCAST_SENT_TITLE,
  DASHBOARD_BROADCAST_WAITS_TITLE,
  broadcastScheduledDetail,
  broadcastSentDetail,
} from '@/constants/dashboard-studio'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import { broadcastWaitHint } from '@/constants/dashboard-broadcast-lists'
import type { DashboardApiBroadcast } from '@/types/types/dashboard-api'
import { dashboardMoment } from '@/lib/dashboard-format'
import { toast } from '@repo/ui/lib/toast'

export const broadcastSentToast = (sent: DashboardApiBroadcast, people: number): void => {
  const { audienceName, failedDetail, pausedDetail, pausedReason, scheduledAt, status } = sent
  if (pausedReason) {
    toast.warning(DASHBOARD_BROADCAST_WAITS_TITLE(), {
      description: broadcastWaitHint(pausedReason, pausedDetail),
    })
    return
  }
  if (status === DASHBOARD_BROADCAST_STATUSES.SCHEDULED && scheduledAt) {
    toast.success(DASHBOARD_BROADCAST_SCHEDULED_TITLE(), {
      description: broadcastScheduledDetail(people, dashboardMoment(scheduledAt)),
    })
    return
  }
  const reachedNobody = status === DASHBOARD_BROADCAST_STATUSES.SENT && sent.recipients === 0
  if (reachedNobody && failedDetail) {
    toast.error(DASHBOARD_BROADCAST_SEND_FAILED_TITLE(), { description: failedDetail })
    return
  }
  toast.success(DASHBOARD_BROADCAST_SENT_TITLE(), {
    description: broadcastSentDetail(people, audienceName),
  })
}
