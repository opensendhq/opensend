import type {
  DashboardEventItem,
  DashboardEventReceiptItem,
} from '@/types/interfaces/dashboard-events'
import type { DashboardApiEvent, DashboardApiEventReceipt } from '@/types/types/dashboard-api'
import { eventFieldsText } from '@/lib/dashboard-events'
import { dashboardAgo } from '@/lib/dashboard-format'

export const eventRowOf = (event: DashboardApiEvent): DashboardEventItem => ({
  id: event.id,
  name: event.name,
  fields: eventFieldsText(event.schema),
  received: event.received,
  lastReceived: dashboardAgo(event.lastReceivedAt),
})

export const eventReceiptRowOf = (
  receipt: DashboardApiEventReceipt,
): DashboardEventReceiptItem => ({
  id: receipt.id,
  email: receipt.email,
  started: receipt.started,
  resumed: receipt.resumed,
  exited: receipt.exited,
  when: dashboardAgo(receipt.createdAt),
})
