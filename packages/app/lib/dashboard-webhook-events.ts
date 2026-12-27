import {
  DASHBOARD_WEBHOOK_EVENTS_DESCRIPTION,
  dashboardWebhookOwnEvents,
} from '@/constants/dashboard-webhook-copy'
import {
  DASHBOARD_WEBHOOK_EVENTS_FIELDS,
  DASHBOARD_WEBHOOK_EVENT_SETS,
} from '@/constants/dashboard-webhook-lists'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'

export const webhookEventSetOf = (events: string[]): string | null => {
  const have = new Set(events)
  const found = Object.entries(DASHBOARD_WEBHOOK_EVENT_SETS).find(
    ([, set]) => set.length === have.size && set.every((event) => have.has(event)),
  )
  return found?.[0] ?? null
}

export const webhookEventFieldsOf = (events: string[]): DashboardCreateField[] => {
  const set = webhookEventSetOf(events)
  return DASHBOARD_WEBHOOK_EVENTS_FIELDS().map((field) =>
    set ? { ...field, initial: set } : field,
  )
}

export const webhookEventsDescriptionOf = (events: string[]): string =>
  events.length > 0 && webhookEventSetOf(events) === null
    ? dashboardWebhookOwnEvents(events.length)
    : DASHBOARD_WEBHOOK_EVENTS_DESCRIPTION()
