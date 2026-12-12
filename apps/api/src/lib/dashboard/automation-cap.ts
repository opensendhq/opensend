import {
  DASHBOARD_AUTOMATION_WAIT_MAX_MS,
  DASHBOARD_CAP_ACTIONS,
  DASHBOARD_CAP_SCOPES,
  DASHBOARD_CAP_SENDS_KEPT,
  DASHBOARD_STEP_MOVES,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_UNIT_SINGULAR,
  dashboardCapReached,
  dashboardCapWait,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS, DASHBOARD_MODES } from '#api/constants/dashboard-sets'
import { durationMs } from '#api/lib/dashboard/automation-time'
import { isoOf } from '#api/lib/dashboard/page'
import { createLog } from '#api/lib/log'
import type {
  DashboardAutomationSend,
  DashboardFrequencyCap,
  DashboardStepFrame,
  DashboardStepResult,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardEmailRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardCapScope } from '#api/types/types/dashboard-automations'

const log = createLog(DASHBOARD_LOG_SCOPE)

const spanText = (cap: DashboardFrequencyCap): string =>
  `${cap.within} ${cap.within === 1 ? DASHBOARD_UNIT_SINGULAR[cap.unit] : cap.unit}`

const sendsOf = async (
  store: DashboardStore,
  workspaceId: string,
  email: string,
): Promise<DashboardAutomationSend[]> =>
  (await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_SENDS, workspaceId, email.toLowerCase()))
    ?.sent ?? []

const countedBy = (
  send: DashboardAutomationSend,
  scope: DashboardCapScope,
  automationId: string,
): boolean => {
  if (scope === DASHBOARD_CAP_SCOPES.ALL) return true
  if (scope === DASHBOARD_CAP_SCOPES.WORKSPACE) return send.automationId !== null
  return send.automationId === automationId
}

export const capHeld = async (frame: DashboardStepFrame): Promise<DashboardStepResult | null> => {
  const { session, automation, settings, run, step, now } = frame
  const cap = settings.frequencyCap ?? null
  if (!cap || run.test || step.to) return null
  const span = durationMs(cap.within, cap.unit)
  const counted = (await sendsOf(session.store, run.workspaceId, run.email))
    .filter((send) => send.at > now - span && countedBy(send, cap.scope, automation.id))
    .map((send) => send.at)
    .toSorted((left, right) => left - right)
  if (counted.length < cap.emails) return null
  if (cap.action === DASHBOARD_CAP_ACTIONS.WAIT) {
    const until = (counted[counted.length - cap.emails] ?? now) + span
    return {
      move: DASHBOARD_STEP_MOVES.WAIT,
      outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
      detail: dashboardCapWait(isoOf(until)),
      until,
    }
  }
  return {
    move: DASHBOARD_STEP_MOVES.NEXT,
    outcome: DASHBOARD_STEP_OUTCOMES.SKIPPED,
    detail: dashboardCapReached(counted.length, spanText(cap), cap.scope),
    to: step.next ?? null,
  }
}

const keptSends = (sends: DashboardAutomationSend[], now: number): DashboardAutomationSend[] =>
  sends
    .filter((send) => send.at > now - DASHBOARD_AUTOMATION_WAIT_MAX_MS)
    .toSorted((left, right) => left.at - right.at)
    .slice(-DASHBOARD_CAP_SENDS_KEPT)

export const sendsNoted = async (
  store: DashboardStore,
  workspaceId: string,
  addresses: string[],
  automationId: string | null,
  now: number,
): Promise<void> => {
  const ids = [...new Set(addresses.map((address) => address.trim().toLowerCase()))].filter(Boolean)
  if (ids.length === 0) return
  const held = new Map(
    (await store.getMany(DASHBOARD_COLLECTIONS.AUTOMATION_SENDS, workspaceId, ids)).map((row) => [
      row.id,
      row,
    ]),
  )
  await store.putMany(
    DASHBOARD_COLLECTIONS.AUTOMATION_SENDS,
    ids.map((id) => {
      const row = held.get(id)
      return {
        id,
        workspaceId,
        createdAt: row?.createdAt ?? now,
        updatedAt: now,
        sent: keptSends([...(row?.sent ?? []), { at: now, automationId }], now),
      }
    }),
  )
}

export const sendRecorded = (
  store: DashboardStore,
  workspaceId: string,
  automationId: string,
  email: string,
  now: number,
): Promise<void> => sendsNoted(store, workspaceId, [email], automationId, now)

const countsEverything = async (store: DashboardStore, workspaceId: string): Promise<boolean> => {
  const every = await store.list(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  return every.rows.some(
    (automation) => automation.live?.settings.frequencyCap?.scope === DASHBOARD_CAP_SCOPES.ALL,
  )
}

export const othersNoted = async (
  store: DashboardStore,
  workspaceId: string,
  rows: DashboardEmailRow[],
  now: number,
): Promise<void> => {
  const real = rows.filter((row) => row.mode !== DASHBOARD_MODES.TEST && row.scheduledAt === null)
  if (real.length === 0) return
  try {
    if (!(await countsEverything(store, workspaceId))) return
    await sendsNoted(
      store,
      workspaceId,
      real.flatMap((row) => row.to),
      null,
      now,
    )
  } catch (error) {
    log.error('sends_not_noted', {
      workspaceId,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}
