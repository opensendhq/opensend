import { DASHBOARD_EMAIL_EVENTS_MAX } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_EMAIL_STATUS_RANK,
  DASHBOARD_ENGAGED_STATUSES,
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
import { afterwards } from '#api/lib/dashboard/afterwards'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { emailEventOf, neverLeft, recipientsOf } from '#api/lib/dashboard/email-shape'
import { sentJoined } from '#api/lib/dashboard/inbox-join'
import { countMetric } from '#api/lib/dashboard/metrics'
import { lateCounted, uncountEmail } from '#api/lib/dashboard/plan-usage'
import { outcomesAfter } from '#api/lib/dashboard/recipient-outcomes'
import { tellerFrom } from '#api/lib/dashboard/teller'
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

const stillWaits = (row: DashboardEmailRow, move: DashboardEmailMove): boolean =>
  row.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED &&
  move.type === DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED

const movedRow = (
  row: DashboardEmailRow,
  move: DashboardEmailMove,
  now: number,
  keepsOutcomes: boolean,
): DashboardEmailRow => {
  const higher =
    !stillWaits(row, move) &&
    DASHBOARD_EMAIL_STATUS_RANK[move.status] > DASHBOARD_EMAIL_STATUS_RANK[row.status]
  const handedAlready =
    move.status === DASHBOARD_EMAIL_STATUSES.SENT &&
    row.events.some((event) => event.type === DASHBOARD_EMAIL_STATUSES.SENT)
  const full = !higher && row.events.length >= DASHBOARD_EMAIL_EVENTS_MAX
  const outcomes = keepsOutcomes ? outcomesAfter(row, move) : row.outcomes
  return {
    ...row,
    ...(outcomes ? { outcomes } : {}),
    updatedAt: now,
    status: higher ? move.status : row.status,
    events:
      handedAlready || full
        ? row.events
        : [...row.events, { type: move.status, at: move.at, detail: move.detail }],
  }
}

const engagedAgain = (row: DashboardEmailRow, move: DashboardEmailMove): boolean => {
  if (!DASHBOARD_ENGAGED_STATUSES.includes(move.status)) return false
  const somebodyElse = move.first === true && recipientsOf(row) > 1
  return !somebodyElse && row.events.some((event) => event.type === move.status)
}

export const emailMoved = async (
  store: DashboardStore,
  ports: DashboardPorts,
  given: DashboardEmailRow,
  move: DashboardEmailMove,
): Promise<DashboardEmailRow | null> => {
  const now = ports.now()
  const { workspaceId } = given
  const moved = await changedRow(store, DASHBOARD_COLLECTIONS.EMAILS, {
    known: given,
    read: () => store.get(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, given.id),
    change: (held) => movedRow(held, move, now, Boolean(ports.statistics?.countsHere)),
    held: ({ status }) => ({ status }),
  })
  if (!moved) return null
  const { before: row, after: stored } = moved
  if (scheduledFailed(row, stored)) await noteDropped(store, stored, now)
  const counted = row.mode !== DASHBOARD_MODES.TEST
  if (
    counted &&
    row.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED &&
    move.status === DASHBOARD_EMAIL_STATUSES.SENT
  ) {
    await countMetric(store, now, workspaceId, row.domain, { sent: recipientsOf(row) })
  }
  if (counted && row.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED && !stillWaits(row, move)) {
    await afterwards(undefined, 'scheduled_joined', () =>
      sentJoined(tellerFrom(store, ports), stored),
    )
    if (neverLeft(stored) || row.countsLater) {
      await afterwards(undefined, 'scheduled_counted', () =>
        (neverLeft(stored) ? uncountEmail : lateCounted)(store, ports, row, recipientsOf(row)),
      )
    }
  }
  const metric = DASHBOARD_PLATFORM_EVENT_METRICS[move.type]
  if (counted && metric && !engagedAgain(row, move)) {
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
