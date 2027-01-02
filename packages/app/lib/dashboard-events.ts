import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_EVENTS_ANY_DATA,
  DASHBOARD_EVENTS_DATA_NOT_JSON,
  DASHBOARD_EVENTS_DATA_NOT_OBJECT,
  DASHBOARD_EVENTS_FIELD_JOINER,
  DASHBOARD_EVENTS_FIELD_SEPARATOR,
  DASHBOARD_EVENTS_LINE_BREAK,
  DASHBOARD_EVENTS_NOTHING_LISTENS,
  dashboardEventLineProblem,
} from '@/constants/dashboard-events'
import { DASHBOARD_PAIR_LINES, DASHBOARD_PAIR_SEPARATOR } from '@/constants/dashboard-lists'
import { dashboardCountLabel } from '@/lib/dashboard-format'
import type {
  DashboardEventDataReading,
  DashboardEventSchemaReading,
} from '@/types/interfaces/dashboard-events'
import type { DashboardApiEvent, DashboardApiEventReceipt } from '@/types/types/dashboard-api'
import type { DashboardEventData, DashboardEventSchema } from '@/types/types/dashboard-events'
import { DASHBOARD_EVENT_FIELD_TYPES } from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'

export const eventFieldsText = (schema: DashboardApiEvent['schema']): string => {
  const fields = Object.entries(schema ?? {})
  if (fields.length === 0) return DASHBOARD_EVENTS_ANY_DATA()
  return fields
    .map(([name, type]) => `${name}${DASHBOARD_EVENTS_FIELD_SEPARATOR}${type}`)
    .join(DASHBOARD_EVENTS_FIELD_JOINER)
}

export const eventSchemaLines = (schema: DashboardApiEvent['schema']): string =>
  Object.entries(schema ?? {})
    .map(([name, type]) => `${name}${DASHBOARD_PAIR_SEPARATOR}${type}`)
    .join(DASHBOARD_EVENTS_LINE_BREAK)

export const eventSchemaOf = (text: string): DashboardEventSchemaReading => {
  const lines = text
    .split(DASHBOARD_PAIR_LINES)
    .map((line) => line.trim())
    .filter(Boolean)
  const types = valuesOf(DASHBOARD_EVENT_FIELD_TYPES)
  const schema: DashboardEventSchema = {}
  for (const line of lines) {
    const at = line.indexOf(DASHBOARD_PAIR_SEPARATOR)
    const name = at > 0 ? line.slice(0, at).trim() : ''
    const wanted = line.slice(at + 1).trim().toLowerCase()
    const type = types.find((candidate) => candidate === wanted)
    if (!name || !type) return { schema: null, problem: dashboardEventLineProblem(line) }
    schema[name] = type
  }
  return { schema: lines.length > 0 ? schema : null, problem: null }
}

export const eventDataOf = (text: string): DashboardEventDataReading => {
  if (!text.trim()) return { data: undefined, problem: null }
  try {
    const parsed: unknown = JSON.parse(text)
    const plain = typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
    return plain
      ? { data: parsed as DashboardEventData, problem: null }
      : { data: undefined, problem: DASHBOARD_EVENTS_DATA_NOT_OBJECT() }
  } catch {
    return { data: undefined, problem: DASHBOARD_EVENTS_DATA_NOT_JSON() }
  }
}

export const eventOutcomeText = (
  receipt: Pick<DashboardApiEventReceipt, 'started' | 'resumed' | 'exited'>,
): string => {
  if (receipt.started + receipt.resumed + receipt.exited === 0) {
    return DASHBOARD_EVENTS_NOTHING_LISTENS()
  }
  const started = dashboardCountLabel(
    receipt.started,
    m['dashboard.events.run'](),
    m['dashboard.events.runs'](),
  ).toLowerCase()
  return m['dashboard.events.itStartedLetGo']({
    started,
    resumed: receipt.resumed.toLocaleString(getLocale()),
    exited: receipt.exited.toLocaleString(getLocale()),
  })
}
