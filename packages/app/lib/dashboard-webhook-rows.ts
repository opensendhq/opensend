import {
  DASHBOARD_EVENT_PREFIX,
  DASHBOARD_NEVER,
  DASHBOARD_NO_ANSWER,
} from '@/constants/dashboard-live'
import type { DashboardDeliveryRow, DashboardWebhook } from '@/types/interfaces/dashboard-lists'
import type { DashboardApiDelivery, DashboardApiWebhook } from '@/types/types/dashboard-api'
import { dashboardAgo, dashboardDay } from '@/lib/dashboard-format'

export const webhookRowOf = (webhook: DashboardApiWebhook): DashboardWebhook => ({
  id: webhook.id,
  url: webhook.url,
  events: webhook.events.map((event) => event.replace(DASHBOARD_EVENT_PREFIX, '')).join(', '),
  status: webhook.status,
  lastDelivery:
    webhook.lastDeliveryAt === null
      ? DASHBOARD_NEVER()
      : `${webhook.lastStatus || DASHBOARD_NO_ANSWER()} · ${dashboardAgo(webhook.lastDeliveryAt)}`,
  created: dashboardDay(webhook.createdAt),
})

export const deliveryRowOf = (delivery: DashboardApiDelivery): DashboardDeliveryRow => ({
  id: delivery.id,
  event: delivery.type,
  state: delivery.state,
  answer: delivery.status > 0 ? String(delivery.status) : delivery.error || DASHBOARD_NO_ANSWER(),
  attempts: delivery.attempts,
  when: dashboardAgo(delivery.createdAt),
})
