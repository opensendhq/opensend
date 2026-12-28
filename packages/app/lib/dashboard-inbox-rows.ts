import { dashboardAgo } from '@/lib/dashboard-format'
import type { DashboardInboxItem } from '@/types/interfaces/dashboard-inboxes'
import type { DashboardApiInboxSummary } from '@/types/types/dashboard-api'

export const inboxRowOf = (inbox: DashboardApiInboxSummary): DashboardInboxItem => ({
  id: inbox.id,
  address: inbox.address,
  name: inbox.name === inbox.address ? '' : inbox.name,
  unread: inbox.unread,
  received: dashboardAgo(inbox.lastReceivedAt),
})
