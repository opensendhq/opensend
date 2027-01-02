import { getLocale } from '@repo/messages/paraglide/runtime'
import type { DashboardAudience, DashboardContact } from '@/types/interfaces/dashboard-lists'
import type { DashboardApiAudience, DashboardApiContact } from '@/types/types/dashboard-api'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DASHBOARD_DAY_KEY_LENGTH } from '@/constants/dashboard-live'
import { m } from '@repo/messages/paraglide/messages'
import { dashboardDay } from '@/lib/dashboard-format'

export const audienceRowOf = (audience: DashboardApiAudience): DashboardAudience => ({
  id: audience.id,
  name: audience.name,
  contacts: audience.contacts,
  subscribed: audience.subscribed,
  unsubscribed: audience.unsubscribed,
  day: audience.createdAt.slice(0, DASHBOARD_DAY_KEY_LENGTH),
})

export const contactRowOf = (contact: DashboardApiContact): DashboardContact => ({
  id: contact.id,
  email: contact.email,
  name: [contact.firstName, contact.lastName].filter(Boolean).join(' '),
  status: contact.status,
  audiences: contact.audienceIds.length,
  added: dashboardDay(contact.createdAt),
})

export const audienceOptionOf = (audience: DashboardApiAudience): DesignSystemOption => ({
  value: audience.id,
  label: audience.name,
  description: m['dashboard.rows.subscribed']({ subscribed: audience.subscribed.toLocaleString(getLocale()) }),
})
