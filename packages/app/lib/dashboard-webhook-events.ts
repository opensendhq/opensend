import {
  DASHBOARD_WEBHOOK_EVENTS_DESCRIPTION,
  dashboardWebhookOwnEvents,
} from '@/constants/dashboard-webhook-copy'
import {
  DASHBOARD_WEBHOOK_EVENT_SETS,
  dashboardWebhookEventsFields,
} from '@/constants/dashboard-webhook-lists'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'

export const webhookEventSetOf = (events: string[]): string | null => {
  const have = new Set(events)
  const found = Object.entries(DASHBOARD_WEBHOOK_EVENT_SETS).find(
    ([, set]) => set.length === have.size && set.every((event) => have.has(event)),
  )
  return found?.[0] ?? null
}

export const webhookEventFieldsOf = (
  events: string[],
  untracked: string | null,
): DashboardCreateField[] => {
  const set = webhookEventSetOf(events)
  return dashboardWebhookEventsFields(untracked).map((field) =>
    set ? { ...field, initial: set } : field,
  )
}

export const webhookEventsDescriptionOf = (events: string[]): string =>
  events.length > 0 && webhookEventSetOf(events) === null
    ? dashboardWebhookOwnEvents(events.length)
    : DASHBOARD_WEBHOOK_EVENTS_DESCRIPTION()
