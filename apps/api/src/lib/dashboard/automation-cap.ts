import {
  DASHBOARD_AUTOMATION_WAIT_MAX_MS,
  DASHBOARD_CAP_ACTIONS,
  DASHBOARD_CAP_PRIOR_MAX,
  DASHBOARD_CAP_PRIOR_PAGE,
  DASHBOARD_CAP_SCOPES,
  DASHBOARD_CAP_SCOPE_FIELD,
  DASHBOARD_CAP_SENDS_KEPT,
  DASHBOARD_CAP_UNSENT_STATUSES,
  DASHBOARD_STEP_MOVES,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_UNIT_SINGULAR,
  dashboardCapReached,
  dashboardCapWait,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_BODY_FIELDS,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_ROW_WRITE_TRIES,
} from '#api/constants/dashboard'
import { DASHBOARD_SCHEDULE_MAX_MS } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { durationMs } from '#api/lib/dashboard/automation-time'
import { isoOf } from '#api/lib/dashboard/page'
import { movedOnAt } from '#api/lib/dashboard/row-text'
import { createLog } from '#api/lib/log'
import type {
  DashboardAutomationSend,
  DashboardAutomationSendsRow,
  DashboardCapNote,
  DashboardCapPrior,
  DashboardFrequencyCap,
  DashboardStepFrame,
  DashboardStepResult,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardAmendment,
  DashboardEmailRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardCapScope } from '#api/types/types/dashboard-automations'

const log = createLog(DASHBOARD_LOG_SCOPE)

const spanText = (cap: DashboardFrequencyCap): string =>
  `${cap.within} ${cap.within === 1 ? DASHBOARD_UNIT_SINGULAR[cap.unit] : cap.unit}`

const failure = (error: unknown): string => (error instanceof Error ? error.message : String(error))

const addressOf = (address: string): string => address.trim().toLowerCase()

const sendsOf = async (
  store: DashboardStore,
  workspaceId: string,
  email: string,
): Promise<DashboardAutomationSend[]> =>
  (await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_SENDS, workspaceId, addressOf(email)))?.sent ??
  []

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
    .filter(
      (send) =>
        send.at <= now && send.at > now - span && countedBy(send, cap.scope, automation.id),
    )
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

const sendsChanged = async (
  store: DashboardStore,
  workspaceId: string,
  addresses: string[],
  change: (sent: DashboardAutomationSend[], address: string) => DashboardAutomationSend[] | null,
  now: number,
): Promise<void> => {
  const collection = DASHBOARD_COLLECTIONS.AUTOMATION_SENDS
  let left = [...new Set(addresses.map(addressOf))].filter(Boolean)
  for (let tries = DASHBOARD_ROW_WRITE_TRIES; tries > 0 && left.length > 0; tries -= 1) {
    const rows = await store.getMany(collection, workspaceId, left)
    const held = new Map(rows.map((row) => [row.id, row]))
    const fresh: DashboardAutomationSendsRow[] = []
    const changes: Record<string, DashboardAmendment> = {}
    for (const id of left) {
      const row = held.get(id)
      const next = change(row?.sent ?? [], id)
      if (next === null) continue
      const sent = keptSends(next, now)
      if (!row) fresh.push({ id, workspaceId, createdAt: now, updatedAt: now, sent })
      else {
        const still = tries > 1 ? { when: { updatedAt: row.updatedAt } } : {}
        changes[id] = { at: movedOnAt(now, row.updatedAt), set: { sent }, ...still }
      }
    }
    const kept = new Set(
      (
        await Promise.all([
          fresh.length > 0 ? store.insertMany(collection, fresh) : [],
          store.adjustMany(collection, workspaceId, changes),
        ])
      ).flat(),
    )
    left = [...fresh.map(({ id }) => id), ...Object.keys(changes)].filter((id) => !kept.has(id))
  }
}

const isBefore = (send: DashboardAutomationSend): boolean =>
  send.automationId === null && send.emailId === undefined

const notesAdded = async (
  store: DashboardStore,
  workspaceId: string,
  notes: DashboardCapNote[],
  now: number,
  replacedFrom: number | null,
): Promise<number> => {
  const grouped = new Map<string, DashboardAutomationSend[]>()
  for (const note of notes) {
    const address = addressOf(note.address)
    if (address) grouped.set(address, [...(grouped.get(address) ?? []), note.send])
  }
  const added = new Map<string, number>()
  await sendsChanged(
    store,
    workspaceId,
    [...grouped.keys()],
    (sent, address) => {
      const known = new Set(sent.flatMap((send) => (send.emailId ? [send.emailId] : [])))
      const fresh = (grouped.get(address) ?? []).filter((send) => {
        if (send.emailId === undefined) return true
        if (known.has(send.emailId)) return false
        known.add(send.emailId)
        return true
      })
      added.set(address, fresh.length)
      if (fresh.length === 0) return null
      const kept =
        replacedFrom === null
          ? sent
          : sent.filter((send) => !isBefore(send) || send.at < replacedFrom)
      return [...kept, ...fresh]
    },
    now,
  )
  return [...added.values()].reduce((sum, count) => sum + count, 0)
}

export const sendsNoted = async (
  store: DashboardStore,
  workspaceId: string,
  addresses: string[],
  automationId: string | null,
  now: number,
): Promise<void> => {
  await notesAdded(
    store,
    workspaceId,
    addresses.map((address) => ({ address, send: { at: now, automationId } })),
    now,
    null,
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
  const capped = await store.rows(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    workspaceId,
    filters: { [DASHBOARD_CAP_SCOPE_FIELD]: DASHBOARD_CAP_SCOPES.ALL },
    limit: 1,
    offset: 0,
  })
  return capped.length > 0
}

const notesOfEmail = (row: DashboardEmailRow, at: number): DashboardCapNote[] =>
  row.to.map((address) => ({ address, send: { at, automationId: null, emailId: row.id } }))

const emailsNoted = async (
  store: DashboardStore,
  workspaceId: string,
  notes: DashboardCapNote[],
  now: number,
): Promise<void> => {
  if (notes.length === 0) return
  try {
    if (!(await countsEverything(store, workspaceId))) return
    await notesAdded(store, workspaceId, notes, now, null)
  } catch (error) {
    log.error('sends_not_noted', { workspaceId, error: failure(error) })
  }
}

export const othersNoted = (
  store: DashboardStore,
  workspaceId: string,
  rows: DashboardEmailRow[],
  now: number,
): Promise<void> =>
  emailsNoted(
    store,
    workspaceId,
    rows
      .filter((row) => row.mode !== DASHBOARD_MODES.TEST)
      .flatMap((row) => notesOfEmail(row, row.scheduledAt ?? now)),
    now,
  )

export const heldNoted = (
  store: DashboardStore,
  row: DashboardEmailRow,
  at: number,
  now: number,
): Promise<void> =>
  emailsNoted(
    store,
    row.workspaceId,
    row.mode === DASHBOARD_MODES.TEST ? [] : notesOfEmail(row, at),
    now,
  )

const noteChanged = async (
  store: DashboardStore,
  row: DashboardEmailRow,
  now: number,
  change: (sent: DashboardAutomationSend[]) => DashboardAutomationSend[],
): Promise<void> => {
  if (row.mode === DASHBOARD_MODES.TEST) return
  try {
    await sendsChanged(
      store,
      row.workspaceId,
      row.to,
      (sent) => (sent.some((send) => send.emailId === row.id) ? change(sent) : null),
      now,
    )
  } catch (error) {
    log.error('send_note_not_changed', {
      workspaceId: row.workspaceId,
      emailId: row.id,
      error: failure(error),
    })
  }
}

export const noteMoved = (store: DashboardStore, row: DashboardEmailRow, now: number): Promise<void> =>
  noteChanged(store, row, now, (sent) =>
    sent.map((send) => (send.emailId === row.id ? { ...send, at: row.scheduledAt ?? now } : send)),
  )

export const noteDropped = (
  store: DashboardStore,
  row: DashboardEmailRow,
  now: number,
): Promise<void> =>
  noteChanged(store, row, now, (sent) => sent.filter((send) => send.emailId !== row.id))

const priorCounted = (row: DashboardEmailRow, held: Set<string>): boolean =>
  row.mode !== DASHBOARD_MODES.TEST &&
  !row.automation &&
  !DASHBOARD_CAP_UNSENT_STATUSES.includes(row.status) &&
  !held.has(row.id)

const heldIdsOf = async (
  store: DashboardStore,
  workspaceId: string,
  rows: DashboardEmailRow[],
): Promise<Set<string>> => {
  const waiting = rows
    .filter((row) => row.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED)
    .map((row) => row.id)
  if (waiting.length === 0) return new Set()
  const holds = await store.getMany(DASHBOARD_COLLECTIONS.HELD_EMAILS, workspaceId, waiting)
  return new Set(holds.map((hold) => hold.id))
}

const priorNotesOf = async (
  store: DashboardStore,
  workspaceId: string,
  from: number,
  now: number,
): Promise<DashboardCapPrior> => {
  const notes: DashboardCapNote[] = []
  let reached = now
  for (let offset = 0; offset < DASHBOARD_CAP_PRIOR_MAX; offset += DASHBOARD_CAP_PRIOR_PAGE) {
    const page = await store.rows(DASHBOARD_COLLECTIONS.EMAILS, {
      workspaceId,
      since: from - DASHBOARD_SCHEDULE_MAX_MS,
      until: now,
      without: DASHBOARD_BODY_FIELDS,
      limit: DASHBOARD_CAP_PRIOR_PAGE,
      offset,
    })
    const held = await heldIdsOf(store, workspaceId, page)
    for (const row of page) {
      if (notes.length >= DASHBOARD_CAP_PRIOR_MAX) return { notes, from: Math.max(from, reached) }
      reached = row.createdAt
      const at = row.scheduledAt ?? row.createdAt
      if (at > from && priorCounted(row, held)) notes.push(...notesOfEmail(row, at))
    }
    if (page.length < DASHBOARD_CAP_PRIOR_PAGE) return { notes, from }
  }
  return { notes, from: Math.max(from, reached) }
}

export const priorSendsNoted = async (
  store: DashboardStore,
  workspaceId: string,
  cap: DashboardFrequencyCap | null | undefined,
  now: number,
): Promise<number> => {
  if (cap?.scope !== DASHBOARD_CAP_SCOPES.ALL) return 0
  try {
    const prior = await priorNotesOf(store, workspaceId, now - durationMs(cap.within, cap.unit), now)
    return await notesAdded(store, workspaceId, prior.notes, now, prior.from)
  } catch (error) {
    log.error('prior_sends_not_noted', { workspaceId, error: failure(error) })
    return 0
  }
}
