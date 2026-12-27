import {
  DASHBOARD_AUTOMATION_LOG_SCOPE,
  DASHBOARD_AUTOMATION_NO_COUNTS,
  DASHBOARD_COUNTS_PER_WRITE,
  DASHBOARD_FIELD_SEPARATOR,
  DASHBOARD_SESSION_ROWS_MAX,
  DASHBOARD_STEPS_FIELD,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_COLLECTIONS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_TEXT_COUNTED,
  DASHBOARD_TEXT_PER_CHARACTER,
} from '#api/constants/dashboard-text'
import { flowIdOf } from '#api/lib/dashboard/automation-flow'
import { parkKeyOf } from '#api/lib/dashboard/automation-values'
import { propertiesOf, propertyFallbacks } from '#api/lib/dashboard/properties'
import { senderDomainName, senderVerified } from '#api/lib/dashboard/sender'
import {
  charactersIn,
  textIsSpent,
  textLeftNow,
  textTaken,
} from '#api/lib/dashboard/text-room'
import { enabledWebhooks, tellWebhooks } from '#api/lib/dashboard/webhook-delivery'
import { createLog } from '#api/lib/log'
import type {
  DashboardAutomationFlowRow,
  DashboardAutomationRow,
  DashboardAutomationSession,
  DashboardAutomationStateRow,
  DashboardCountChange,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardDomainRow,
  DashboardPorts,
  DashboardStore,
  DashboardWebhookRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'
import type {
  DashboardAutomationCounter,
  DashboardStepCounter,
} from '#api/types/types/dashboard-automations'
import type { DashboardDefer } from '#api/types/types/dashboard'
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_AUTOMATION_LOG_SCOPE)

export const automationSession = (
  store: DashboardStore,
  ports: DashboardPorts,
  defer?: DashboardDefer,
): DashboardAutomationSession => ({
  store,
  ports,
  defer,
  telling: Promise.resolve(),
  automations: new Map(),
  flows: new Map(),
  domains: new Map(),
  hooks: new Map(),
  topics: new Map(),
  fallbacks: new Map(),
  rooms: new Map(),
  counts: new Map(),
  inline: 0,
  asks: 0,
})

export const blankState = (
  workspaceId: string,
  automationId: string,
  now: number,
): DashboardAutomationStateRow => ({
  id: automationId,
  workspaceId,
  createdAt: now,
  updatedAt: now,
  ...DASHBOARD_AUTOMATION_NO_COUNTS,
  lastRunAt: null,
  steps: {},
  dueAt: null,
  sweepCursor: null,
  sweepDay: '',
  sweepLast: null,
  releasing: false,
  limitId: null,
  backfill: null,
})

const heldRow = <Row>(
  held: Map<string, Promise<Row>>,
  key: string,
  read: () => Promise<Row>,
): Promise<Row> => {
  const known = held.get(key)
  if (known) return known
  const found = read()
  held.set(key, found)
  const [oldest] = held.keys()
  if (oldest !== undefined && held.size > DASHBOARD_SESSION_ROWS_MAX) held.delete(oldest)
  return found
}

export const automationOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
  id: string,
): Promise<DashboardAutomationRow | null> =>
  heldRow(session.automations, parkKeyOf(workspaceId, id), () =>
    session.store.get(DASHBOARD_COLLECTIONS.AUTOMATIONS, workspaceId, id),
  )

export const holdAutomation = (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow,
): void => {
  forgetAutomation(session, automation.workspaceId, automation.id)
  void heldRow(session.automations, parkKeyOf(automation.workspaceId, automation.id), () =>
    Promise.resolve(automation),
  )
}

export const forgetAutomation = (
  session: DashboardAutomationSession,
  workspaceId: string,
  id: string,
): void => {
  session.automations.delete(parkKeyOf(workspaceId, id))
}

export const flowOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
  automationId: string,
  version: number,
): Promise<DashboardAutomationFlowRow | null> => {
  const id = flowIdOf(automationId, version)
  return heldRow(session.flows, parkKeyOf(workspaceId, id), () =>
    session.store.get(DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, workspaceId, id),
  )
}

export const senderDomainOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
  from: string,
): Promise<DashboardDomainRow | null> => {
  const name = senderDomainName(from)
  const key = parkKeyOf(workspaceId, name)
  const known = session.domains.get(key)
  if (known) return known
  const found = senderVerified(session.store, workspaceId, from)
  session.domains.set(key, found)
  return found
}

export const topicRowOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
  id: string,
): Promise<DashboardTopicRow | null> => {
  const key = parkKeyOf(workspaceId, id)
  const known = session.topics.get(key)
  if (known) return known
  const found = session.store.get(DASHBOARD_COLLECTIONS.TOPICS, workspaceId, id)
  session.topics.set(key, found)
  return found
}

export const fallbacksOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
): Promise<Record<string, string>> => {
  const known = session.fallbacks.get(workspaceId)
  if (known) return known
  const found = propertiesOf(session.store, workspaceId).then(propertyFallbacks)
  session.fallbacks.set(workspaceId, found)
  return found
}

const hooksOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
): Promise<DashboardWebhookRow[]> => {
  const known = session.hooks.get(workspaceId)
  if (known) return known
  const found = enabledWebhooks(session.store, workspaceId)
  session.hooks.set(workspaceId, found)
  return found
}

const roomOf = (
  { store, ports, rooms }: DashboardAutomationSession,
  workspaceId: string,
): Promise<number | null> => {
  const left = rooms.get(workspaceId) ?? textLeftNow(store, ports.now(), workspaceId)
  rooms.set(workspaceId, left)
  return left
}

export const roomIsSpent = async (
  session: DashboardAutomationSession,
  workspaceId: string,
): Promise<boolean> =>
  textIsSpent(session.store, workspaceId, await roomOf(session, workspaceId))

export const runRoomTaken = async (
  session: DashboardAutomationSession,
  workspaceId: string,
  data: Record<string, unknown>,
): Promise<(() => void) | null> => {
  const left = await roomOf(session, workspaceId)
  const characters = left === null ? 0 : charactersIn(data)
  return textTaken(
    session.store,
    session.ports.now(),
    workspaceId,
    left,
    Math.max(DASHBOARD_TEXT_COUNTED, characters * DASHBOARD_TEXT_PER_CHARACTER),
  )
}

export const tellHooks = async (
  session: DashboardAutomationSession,
  workspaceId: string,
  type: DashboardWebhookEvent,
  eventId: string,
  data: Record<string, unknown>,
): Promise<void> => {
  const { store, ports, defer } = session
  const tell = async (): Promise<void> =>
    tellWebhooks(store, ports, await hooksOf(session, workspaceId), type, eventId, data)
  if (!defer) return tell()
  session.telling = session.telling.then(tell).catch((error: unknown) => {
    log.error('hooks_not_told', {
      workspaceId,
      eventId,
      error: error instanceof Error ? error.message : String(error),
    })
  })
  defer(session.telling)
}

const changeOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
  automationId: string,
): Record<string, number> => {
  const key = parkKeyOf(workspaceId, automationId)
  const known = session.counts.get(key)
  if (known) return known.add
  const add: Record<string, number> = {}
  session.counts.set(key, { workspaceId, automationId, add, lastRunAt: null })
  return add
}

export const countRun = (
  session: DashboardAutomationSession,
  workspaceId: string,
  automationId: string,
  counter: DashboardAutomationCounter,
  amount: number,
): void => {
  const add = changeOf(session, workspaceId, automationId)
  add[counter] = (add[counter] ?? 0) + amount
}

export const countStep = (
  session: DashboardAutomationSession,
  workspaceId: string,
  automationId: string,
  stepId: string,
  counter: DashboardStepCounter,
  amount: number,
): void => {
  const add = changeOf(session, workspaceId, automationId)
  const path = [DASHBOARD_STEPS_FIELD, stepId, counter].join(DASHBOARD_FIELD_SEPARATOR)
  add[path] = (add[path] ?? 0) + amount
}

export const stampRun = (
  session: DashboardAutomationSession,
  workspaceId: string,
  automationId: string,
  at: number,
): void => {
  changeOf(session, workspaceId, automationId)
  const change = session.counts.get(parkKeyOf(workspaceId, automationId))
  if (change) change.lastRunAt = at
}

const countsKept = async (
  { store, ports }: DashboardAutomationSession,
  { workspaceId, automationId, add, lastRunAt }: DashboardCountChange,
): Promise<void> => {
  const amounts = Object.entries(add).filter(([, amount]) => amount !== 0)
  if (amounts.length === 0 && lastRunAt === null) return
  const at = ports.now()
  let start = 0
  do {
    await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, automationId, {
      at,
      add: Object.fromEntries(amounts.slice(start, start + DASHBOARD_COUNTS_PER_WRITE)),
      ...(lastRunAt === null ? {} : { set: { lastRunAt } }),
    })
    start += DASHBOARD_COUNTS_PER_WRITE
  } while (start < amounts.length)
}

const countsTried = async (
  session: DashboardAutomationSession,
  change: DashboardCountChange,
): Promise<void> => {
  try {
    await countsKept(session, change)
  } catch (error) {
    log.error('counts_failed', {
      workspaceId: change.workspaceId,
      automationId: change.automationId,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

export const flushCounts = async (session: DashboardAutomationSession): Promise<void> => {
  const changes = [...session.counts.values()]
  session.counts.clear()
  const counted = Promise.all(changes.map((change) => countsTried(session, change)))
  if (session.defer) session.defer(counted)
  else await counted
}
