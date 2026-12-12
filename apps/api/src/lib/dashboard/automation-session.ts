import {
  DASHBOARD_AUTOMATION_NO_COUNTS,
  DASHBOARD_FIELD_SEPARATOR,
  DASHBOARD_STEPS_FIELD,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_ADDRESS_DOMAIN } from '#api/constants/dashboard'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_WEBHOOK_STATUSES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_WEBHOOK_LIST_MAX } from '#api/constants/dashboard-webhooks'
import { flowIdOf } from '#api/lib/dashboard/automation-flow'
import { parkKeyOf } from '#api/lib/dashboard/automation-values'
import { propertiesOf, propertyFallbacks } from '#api/lib/dashboard/properties'
import { deliverTo } from '#api/lib/dashboard/webhook-delivery'
import type {
  DashboardAutomationFlowRow,
  DashboardAutomationRow,
  DashboardAutomationSession,
  DashboardAutomationStateRow,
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
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

export const automationSession = (
  store: DashboardStore,
  ports: DashboardPorts,
): DashboardAutomationSession => ({
  store,
  ports,
  automations: new Map(),
  flows: new Map(),
  domains: new Map(),
  hooks: new Map(),
  topics: new Map(),
  fallbacks: new Map(),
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
  backfill: null,
})

export const automationOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
  id: string,
): Promise<DashboardAutomationRow | null> => {
  const key = parkKeyOf(workspaceId, id)
  const known = session.automations.get(key)
  if (known) return known
  const found = session.store.get(DASHBOARD_COLLECTIONS.AUTOMATIONS, workspaceId, id)
  session.automations.set(key, found)
  return found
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
  const key = parkKeyOf(workspaceId, id)
  const known = session.flows.get(key)
  if (known) return known
  const found = session.store.get(DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, workspaceId, id)
  session.flows.set(key, found)
  return found
}

export const senderDomainOf = (
  session: DashboardAutomationSession,
  workspaceId: string,
  from: string,
): Promise<DashboardDomainRow | null> => {
  const name = DASHBOARD_ADDRESS_DOMAIN.exec(from)?.[1]?.toLowerCase() ?? ''
  const key = parkKeyOf(workspaceId, name)
  const known = session.domains.get(key)
  if (known) return known
  const found = name
    ? session.store
        .list(DASHBOARD_COLLECTIONS.DOMAINS, {
          workspaceId,
          filters: { name, status: DASHBOARD_DOMAIN_STATUSES.VERIFIED },
          limit: 1,
          offset: 0,
        })
        .then((page) => page.rows[0] ?? null)
    : Promise.resolve(null)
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
  const found = session.store
    .list(DASHBOARD_COLLECTIONS.WEBHOOKS, {
      workspaceId,
      filters: { status: DASHBOARD_WEBHOOK_STATUSES.ENABLED },
      limit: DASHBOARD_WEBHOOK_LIST_MAX,
      offset: 0,
    })
    .then((page) => page.rows)
  session.hooks.set(workspaceId, found)
  return found
}

export const tellHooks = async (
  session: DashboardAutomationSession,
  workspaceId: string,
  type: DashboardWebhookEvent,
  eventId: string,
  data: Record<string, unknown>,
): Promise<void> => {
  const hooks = (await hooksOf(session, workspaceId)).filter((hook) => hook.events.includes(type))
  await Promise.all(
    hooks.map((hook) => deliverTo(session.store, session.ports, hook, type, eventId, data)),
  )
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

export const flushCounts = async (session: DashboardAutomationSession): Promise<void> => {
  const changes = [...session.counts.values()]
  session.counts.clear()
  const now = session.ports.now()
  for (const change of changes) {
    const add = Object.fromEntries(Object.entries(change.add).filter(([, amount]) => amount !== 0))
    if (Object.keys(add).length === 0 && change.lastRunAt === null) continue
    await session.store.adjust(
      DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
      change.workspaceId,
      change.automationId,
      {
        at: now,
        add,
        ...(change.lastRunAt === null ? {} : { set: { lastRunAt: change.lastRunAt } }),
      },
    )
  }
}
