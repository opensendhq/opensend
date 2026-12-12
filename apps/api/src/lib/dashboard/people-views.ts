import { DASHBOARD_OBJECTS } from '#api/constants/dashboard-sets'
import { isoOf, isoOrNull } from '#api/lib/dashboard/page'
import type { contactView } from '#api/lib/dashboard/contacts'
import type { topicView } from '#api/lib/dashboard/topics'
import type { DashboardContactRow } from '#api/types/interfaces/dashboard'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'
import type { DashboardTopicChoice } from '#api/types/types/dashboard-people'
import type { z } from 'zod'

export const contactViewOf = (row: DashboardContactRow): z.input<typeof contactView> => ({
  object: DASHBOARD_OBJECTS.CONTACT,
  id: row.id,
  email: row.email,
  firstName: row.firstName,
  lastName: row.lastName,
  status: row.status,
  unsubscribedAt: isoOrNull(row.unsubscribedAt),
  unsubscribeReason: row.unsubscribeReason ?? null,
  properties: row.properties ?? {},
  audienceIds: row.audienceIds ?? [],
  topics: row.topics ?? {},
  createdAt: isoOf(row.createdAt),
  updatedAt: isoOf(row.updatedAt),
})

export const topicChoiceOf = (
  topic: DashboardTopicRow,
  contact: DashboardContactRow,
): DashboardTopicChoice => contact.topics?.[topic.id] ?? topic.defaultSubscription

export const topicViewOf = (
  row: DashboardTopicRow,
  contact: DashboardContactRow | null = null,
): z.input<typeof topicView> => ({
  object: DASHBOARD_OBJECTS.TOPIC,
  id: row.id,
  name: row.name,
  description: row.description,
  defaultSubscription: row.defaultSubscription,
  visibility: row.visibility,
  subscription: contact ? topicChoiceOf(row, contact) : null,
  createdAt: isoOf(row.createdAt),
  updatedAt: isoOf(row.updatedAt),
})
