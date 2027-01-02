import { getLocale } from '@repo/messages/paraglide/runtime'
import { DASHBOARD_BROADCAST_UNSCHEDULED } from '@/constants/dashboard-broadcast-lists'
import type { DashboardBroadcastStatus } from '@repo/api/types/types/dashboard-sets'
import {
  DASHBOARD_BROADCAST_PAUSE_REASONS,
  DASHBOARD_BROADCAST_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import type { DashboardBroadcast } from '@/types/interfaces/dashboard-lists'
import type { DashboardApiBroadcast } from '@/types/types/dashboard-api'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import { dashboardDay, dashboardMoment } from '@/lib/dashboard-format'
import { DASHBOARD_PERCENT } from '@/constants/dashboard-live'
import { m } from '@repo/messages/paraglide/messages'

const broadcastWhen = (broadcast: DashboardApiBroadcast): string => {
  if (broadcast.status === DASHBOARD_BROADCAST_STATUSES.SENT && broadcast.sentAt) {
    return dashboardDay(broadcast.sentAt)
  }
  return broadcast.scheduledAt
    ? dashboardMoment(broadcast.scheduledAt)
    : DASHBOARD_BROADCAST_UNSCHEDULED()
}

export const broadcastRowOf = (broadcast: DashboardApiBroadcast): DashboardBroadcast => ({
  id: broadcast.id,
  name: broadcast.name,
  status: broadcast.status,
  pausedReason: broadcast.pausedReason,
  pausedDetail: broadcast.pausedDetail,
  audience: broadcast.audienceName,
  recipients: broadcast.recipients,
  delivered:
    broadcast.status === DASHBOARD_BROADCAST_STATUSES.SENT && broadcast.recipients > 0
      ? Math.round((broadcast.delivered / broadcast.recipients) * DASHBOARD_PERCENT * 10) / 10
      : null,
  when: broadcastWhen(broadcast),
})

export const broadcastSendReason = (
  status: DashboardBroadcastStatus,
  refuser: string | null,
): string | undefined => {
  if (status === DASHBOARD_BROADCAST_STATUSES.SENT) {
    return m['dashboard.broadcasts.thisBroadcastWasAlready']()
  }
  if (status === DASHBOARD_BROADCAST_STATUSES.SENDING) {
    return m['dashboard.broadcasts.alreadyGoingOut']()
  }
  return refuser === null ? undefined : m['dashboard.broadcasts.sendingOff']({ name: refuser })
}

export const broadcastWaits = (
  { pausedReason }: DashboardApiBroadcast,
  refuser: string | null,
): boolean =>
  pausedReason !== null &&
  (refuser === null || pausedReason !== DASHBOARD_BROADCAST_PAUSE_REASONS.SERVICE)

export const broadcastEditable = (broadcast: DashboardApiBroadcast): boolean =>
  broadcast.status === DASHBOARD_BROADCAST_STATUSES.DRAFT ||
  broadcast.status === DASHBOARD_BROADCAST_STATUSES.SCHEDULED

const broadcastTrackingOf = (broadcast: DashboardApiBroadcast, untracked: boolean): string => {
  if (untracked) return m['dashboard.rows.trackingNone']()
  if (broadcast.openTracking && broadcast.clickTracking) return m['dashboard.rows.trackingBoth']()
  if (broadcast.openTracking) return m['dashboard.rows.trackingOpens']()
  if (broadcast.clickTracking) return m['dashboard.rows.trackingClicks']()
  return m['dashboard.rows.trackingNone']()
}

export const broadcastDetailsOf = (
  broadcast: DashboardApiBroadcast,
  untracked: boolean,
): PropertyListItem[] => [
  { id: 'audience', label: m['dashboard.rows.audience'](), value: broadcast.audienceName },
  {
    id: 'tracking',
    label: m['dashboard.rows.tracking'](),
    value: broadcastTrackingOf(broadcast, untracked),
  },
  {
    id: 'recipients',
    label: m['dashboard.rows.recipients'](),
    value: broadcast.recipients.toLocaleString(getLocale()),
    counted: true,
  },
  ...(broadcastEditable(broadcast)
    ? []
    : [
        {
          id: 'delivered',
          label: m['dashboard.rows.delivered'](),
          value: broadcast.delivered.toLocaleString(getLocale()),
          counted: true,
        },
        {
          id: 'failed',
          label: m['dashboard.rows.notSent'](),
          value: broadcast.failed.toLocaleString(getLocale()),
          counted: true,
        },
        ...(broadcast.failed > 0 && broadcast.failedDetail
          ? [
              {
                id: 'refused',
                label: m['dashboard.rows.notSentReason'](),
                value: broadcast.failedDetail,
                whole: true,
              },
            ]
          : []),
      ]),
  {
    id: 'when',
    label:
      broadcast.status === DASHBOARD_BROADCAST_STATUSES.SENT
        ? m['dashboard.rows.sent2']()
        : m['dashboard.rows.scheduledFor2'](),
    value: broadcastWhen(broadcast),
  },
  {
    id: 'from',
    label: m['dashboard.rows.from2'](),
    value: broadcast.from || m['dashboard.rows.notSet'](),
  },
  {
    id: 'id',
    label: m['dashboard.rows.broadcastId'](),
    value: broadcast.id,
    copy: broadcast.id,
    field: true,
  },
  {
    id: 'created',
    label: m['dashboard.rows.created2'](),
    value: dashboardMoment(broadcast.createdAt),
  },
]
