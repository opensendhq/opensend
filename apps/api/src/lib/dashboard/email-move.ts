import {
  DASHBOARD_EMAIL_STATUS_RANK,
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_EVENT_METRICS,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_PLATFORM_WEBHOOK_EVENTS } from '#api/constants/dashboard-webhooks'
import { noteDropped } from '#api/lib/dashboard/automation-cap'
import { emailActivity } from '#api/lib/dashboard/automation-engine'
import { emailEventOf, recipientsOf } from '#api/lib/dashboard/email-shape'
import { countMetric } from '#api/lib/dashboard/metrics'
import { emitWebhookEvent } from '#api/lib/dashboard/webhook-delivery'
import type {
  DashboardEmailMove,
  DashboardEmailRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const scheduledFailed = (row: DashboardEmailRow, stored: DashboardEmailRow): boolean =>
  row.scheduledAt !== null &&
  row.status !== DASHBOARD_EMAIL_STATUSES.FAILED &&
  stored.status === DASHBOARD_EMAIL_STATUSES.FAILED

export const emailMoved = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardEmailRow,
  move: DashboardEmailMove,
): Promise<DashboardEmailRow> => {
  const now = ports.now()
  const { workspaceId } = row
  const higher = DASHBOARD_EMAIL_STATUS_RANK[move.status] > DASHBOARD_EMAIL_STATUS_RANK[row.status]
  const handedAlready =
    move.status === DASHBOARD_EMAIL_STATUSES.SENT &&
    row.events.some((event) => event.type === DASHBOARD_EMAIL_STATUSES.SENT)
  const stored = await store.put(DASHBOARD_COLLECTIONS.EMAILS, {
    ...row,
    updatedAt: now,
    status: higher ? move.status : row.status,
    events: handedAlready
      ? row.events
      : [...row.events, { type: move.status, at: move.at, detail: move.detail }],
  })
  if (scheduledFailed(row, stored)) await noteDropped(store, stored, now)
  const counted = row.mode !== DASHBOARD_MODES.TEST
  if (
    counted &&
    row.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED &&
    move.status === DASHBOARD_EMAIL_STATUSES.SENT
  ) {
    await countMetric(store, now, workspaceId, row.domain, { sent: recipientsOf(row) })
  }
  const metric = DASHBOARD_PLATFORM_EVENT_METRICS[move.type]
  if (counted && metric) {
    await countMetric(store, now, workspaceId, row.domain, {
      [metric]: Math.max(1, move.recipients),
    })
  }
  if (row.broadcastId && move.type === DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED) {
    await store.adjust(DASHBOARD_COLLECTIONS.BROADCASTS, workspaceId, row.broadcastId, {
      at: now,
      add: { delivered: 1 },
    })
  }
  const told = DASHBOARD_PLATFORM_WEBHOOK_EVENTS[move.type]
  if (told) {
    await emitWebhookEvent(store, ports, workspaceId, told, move.id, emailEventOf(row, move.detail))
  }
  if (counted || row.automation) {
    await emailActivity(
      store,
      ports,
      row,
      move.status,
      !row.events.some((event) => event.type === move.status),
    )
  }
  return stored
}
