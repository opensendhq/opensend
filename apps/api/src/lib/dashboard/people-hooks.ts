import { DASHBOARD_COLLECTIONS, DASHBOARD_WEBHOOK_EVENTS } from '#api/constants/dashboard-sets'
import { contactViewOf, topicViewOf } from '#api/lib/dashboard/people-views'
import { told } from '#api/lib/dashboard/teller'
import type { DashboardContactRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardTopicRow, DashboardTopicTold } from '#api/types/interfaces/dashboard-people'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'

const comparedOf = (row: DashboardContactRow): string =>
  JSON.stringify({ ...contactViewOf(row), topics: null, updatedAt: null })

const choicesChanged = async (
  store: DashboardStore,
  before: DashboardContactRow,
  after: DashboardContactRow,
): Promise<DashboardTopicTold[]> => {
  const held = before.topics ?? {}
  const next = after.topics ?? {}
  const ids = [...new Set([...Object.keys(held), ...Object.keys(next)])].filter(
    (id) => held[id] !== next[id],
  )
  if (ids.length === 0) return []
  const cleared = ids.filter((id) => next[id] === undefined)
  const defaults = new Map(
    cleared.length === 0
      ? []
      : (await store.getMany(DASHBOARD_COLLECTIONS.TOPICS, after.workspaceId, cleared)).map(
          (topic) => [topic.id, topic.defaultSubscription],
        ),
  )
  return ids.flatMap((id) => {
    const subscription = next[id] ?? defaults.get(id)
    return subscription ? [{ id, subscription }] : []
  })
}

export const contactTold = async (
  teller: DashboardTeller | null,
  before: DashboardContactRow | null,
  after: DashboardContactRow | null,
): Promise<void> => {
  const row = after ?? before
  if (!teller || !row) return
  if (!before && after) {
    await told(teller, row.workspaceId, [
      { type: DASHBOARD_WEBHOOK_EVENTS.CONTACT_CREATED, data: contactViewOf(after) },
    ])
    return
  }
  if (before && !after) {
    await told(teller, row.workspaceId, [
      { type: DASHBOARD_WEBHOOK_EVENTS.CONTACT_DELETED, data: contactViewOf(before) },
    ])
    return
  }
  if (!before || !after) return
  const topics = await choicesChanged(teller.store, before, after)
  await told(teller, row.workspaceId, [
    ...(comparedOf(before) === comparedOf(after)
      ? []
      : [{ type: DASHBOARD_WEBHOOK_EVENTS.CONTACT_UPDATED, data: contactViewOf(after) }]),
    ...(topics.length === 0
      ? []
      : [
          {
            type: DASHBOARD_WEBHOOK_EVENTS.CONTACT_TOPICS_UPDATED,
            data: { id: after.id, email: after.email, topics },
          },
        ]),
  ])
}

const topicComparedOf = (row: DashboardTopicRow): string =>
  JSON.stringify({ ...topicViewOf(row), updatedAt: null })

export const topicTold = async (
  teller: DashboardTeller,
  before: DashboardTopicRow | null,
  after: DashboardTopicRow | null,
): Promise<void> => {
  const row = after ?? before
  if (!row) return
  if (before && after && topicComparedOf(before) === topicComparedOf(after)) return
  const type = !before
    ? DASHBOARD_WEBHOOK_EVENTS.TOPIC_CREATED
    : after
      ? DASHBOARD_WEBHOOK_EVENTS.TOPIC_UPDATED
      : DASHBOARD_WEBHOOK_EVENTS.TOPIC_DELETED
  await told(teller, row.workspaceId, [{ type, data: topicViewOf(row) }])
}
