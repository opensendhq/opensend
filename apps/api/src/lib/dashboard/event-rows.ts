import {
  DASHBOARD_EVENT_FIELD_TYPES,
  DASHBOARD_FALSE_TEXT,
  DASHBOARD_TRUE_TEXT,
  dashboardEventFieldProblem,
  dashboardEventId,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_COLLECTIONS, DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import type {
  DashboardEventLogRow,
  DashboardEventRow,
  DashboardSignal,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardEventFieldType } from '#api/types/types/dashboard-automations'

export const blankEvent = (
  workspaceId: string,
  id: string,
  name: string,
  now: number,
): DashboardEventRow => ({
  id,
  workspaceId,
  createdAt: now,
  updatedAt: now,
  name,
  schema: null,
  received: 0,
  lastReceivedAt: null,
})

const typedValue = (value: unknown, type: DashboardEventFieldType): unknown => {
  const plain = typeof value === 'number' || typeof value === 'boolean'
  if (type === DASHBOARD_EVENT_FIELD_TYPES.STRING) {
    return typeof value === 'string' ? value : plain ? String(value) : undefined
  }
  if (type === DASHBOARD_EVENT_FIELD_TYPES.NUMBER) {
    const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
    return typeof number === 'number' && Number.isFinite(number) ? number : undefined
  }
  if (type === DASHBOARD_EVENT_FIELD_TYPES.BOOLEAN) {
    if (typeof value === 'boolean') return value
    if (value === DASHBOARD_TRUE_TEXT) return true
    return value === DASHBOARD_FALSE_TEXT ? false : undefined
  }
  const moment =
    typeof value === 'number' ? value : typeof value === 'string' ? Date.parse(value) : Number.NaN
  return Number.isFinite(moment) ? new Date(moment).toISOString() : undefined
}

export const eventDataFit = (
  data: Record<string, unknown>,
  schema: DashboardEventRow['schema'],
): Record<string, unknown> | string => {
  const next = { ...data }
  for (const [field, type] of Object.entries(schema ?? {})) {
    if (data[field] === undefined || data[field] === null) continue
    const value = typedValue(data[field], type)
    if (value === undefined) return dashboardEventFieldProblem(field, type)
    next[field] = value
  }
  return next
}

export const eventReceived = async (
  store: DashboardStore,
  ports: DashboardPorts,
  signal: DashboardSignal,
): Promise<DashboardEventLogRow> => {
  const { workspaceId, name } = signal
  const now = ports.now()
  const eventId = dashboardEventId(name)
  const [entry] = await Promise.all([
    store.put(DASHBOARD_COLLECTIONS.EVENT_LOGS, {
      id: ports.id(DASHBOARD_ID_PREFIXES.RECEIPT),
      workspaceId,
      createdAt: now,
      updatedAt: now,
      eventId,
      name,
      email: signal.email,
      contactId: signal.contactId,
      data: signal.data,
      started: 0,
      resumed: 0,
      exited: 0,
    }),
    store.adjust(
      DASHBOARD_COLLECTIONS.EVENTS,
      workspaceId,
      eventId,
      { at: now, add: { received: 1 }, set: { lastReceivedAt: now } },
      blankEvent(workspaceId, eventId, name, now),
    ),
  ])
  return entry
}
