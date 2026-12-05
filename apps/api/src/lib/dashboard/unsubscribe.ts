import {
  DASHBOARD_PREFERENCES_ACTION_FIELD,
  DASHBOARD_PREFERENCES_ALL_VALUE,
  DASHBOARD_PREFERENCES_MESSAGE,
  DASHBOARD_PREFERENCES_SAVE_VALUE,
  DASHBOARD_PREFERENCES_SAVED_MESSAGE,
  DASHBOARD_PREFERENCES_SAVED_TITLE,
  DASHBOARD_PREFERENCES_TITLE,
  DASHBOARD_PREFERENCES_TOPIC_FIELD,
  DASHBOARD_TOPIC_LEFT_TITLE,
  DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE,
  DASHBOARD_UNSUBSCRIBE_ASK_TITLE,
  DASHBOARD_UNSUBSCRIBE_GONE_MESSAGE,
  DASHBOARD_UNSUBSCRIBE_GONE_TITLE,
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_SEPARATOR,
  DASHBOARD_UNSUBSCRIBE_TOPIC_PARTS,
  dashboardPreferencesPage,
  dashboardTopicLeftMessage,
  dashboardUnsubscribePage,
} from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '#api/constants/dashboard-defaults'
import { unsubscribeTokenOf } from '#api/lib/dashboard/broadcast-send'
import { DASHBOARD_SYSTEM_EVENTS } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_VISIBILITIES,
} from '#api/constants/dashboard-people'
import { DASHBOARD_COLLECTIONS, DASHBOARD_CONTACT_STATUSES } from '#api/constants/dashboard-sets'
import { systemSignal } from '#api/lib/dashboard/automation-engine'
import {
  changeContact,
  contactSignal,
  unsubscribeContact,
} from '#api/lib/dashboard/contact-rows'
import { sameText } from '#api/lib/dashboard/seal'
import { htmlSafe } from '#api/lib/dashboard/slots'
import { topicChoiceOf, topicsOf } from '#api/lib/dashboard/topics'
import type {
  DashboardContactRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardTopicRow,
  DashboardUnsubscribeTarget,
} from '#api/types/interfaces/dashboard-people'

export const unsubscribeTarget = async (
  store: DashboardStore,
  ports: DashboardPorts,
  token: string,
): Promise<DashboardUnsubscribeTarget | null> => {
  const parts = token.split(DASHBOARD_UNSUBSCRIBE_SEPARATOR)
  const [workspaceId, contactId] = parts
  const topicId = parts.length === DASHBOARD_UNSUBSCRIBE_TOPIC_PARTS ? (parts[2] ?? null) : null
  if (!workspaceId || !contactId) return null
  const expected = await unsubscribeTokenOf(ports, workspaceId, contactId, topicId)
  if (!expected || !sameText(expected, token)) return null
  const direct = await store.get(DASHBOARD_COLLECTIONS.CONTACTS, workspaceId, contactId)
  if (direct) return { contact: direct, topicId }
  const alias = await store.get(DASHBOARD_COLLECTIONS.CONTACT_ALIASES, workspaceId, contactId)
  const contact = alias
    ? await store.get(DASHBOARD_COLLECTIONS.CONTACTS, workspaceId, alias.contactId)
    : null
  return contact ? { contact, topicId } : null
}

export const unsubscribeAskPage = (): string =>
  dashboardUnsubscribePage(
    DASHBOARD_UNSUBSCRIBE_ASK_TITLE,
    DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE,
    DASHBOARD_UNSUBSCRIBE_PAGE.accent,
    DASHBOARD_UNSUBSCRIBE_LABEL,
  )

export const unsubscribeGonePage = (): string =>
  dashboardUnsubscribePage(
    DASHBOARD_UNSUBSCRIBE_GONE_TITLE,
    DASHBOARD_UNSUBSCRIBE_GONE_MESSAGE,
    DASHBOARD_UNSUBSCRIBE_PAGE.accent,
    null,
  )

const accentOf = async (store: DashboardStore, workspaceId: string): Promise<string> => {
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return (workspace?.unsubscribePage ?? DASHBOARD_UNSUBSCRIBE_PAGE).accent
}

const shownTopics = async (
  store: DashboardStore,
  target: DashboardUnsubscribeTarget,
): Promise<DashboardTopicRow[]> =>
  (await topicsOf(store, target.contact.workspaceId)).filter(
    (topic) =>
      topic.visibility === DASHBOARD_TOPIC_VISIBILITIES.PUBLIC ||
      topic.id === target.topicId ||
      target.contact.topics?.[topic.id] !== undefined,
  )

export const unsubscribePageFor = async (
  store: DashboardStore,
  target: DashboardUnsubscribeTarget,
): Promise<string> => {
  const topics = await shownTopics(store, target)
  if (topics.length === 0) return unsubscribeAskPage()
  return dashboardPreferencesPage(
    DASHBOARD_PREFERENCES_TITLE,
    DASHBOARD_PREFERENCES_MESSAGE,
    await accentOf(store, target.contact.workspaceId),
    topics.map((topic) => ({
      id: htmlSafe(topic.id),
      name: htmlSafe(topic.name),
      description: htmlSafe(topic.description),
      on: topicChoiceOf(topic, target.contact) === DASHBOARD_TOPIC_CHOICES.OPT_IN,
    })),
  )
}

export const unsubscribeByToken = async (
  store: DashboardStore,
  ports: DashboardPorts,
  contact: DashboardContactRow,
): Promise<string> => {
  await unsubscribeContact(store, ports.now(), contact)
  if (contact.status !== DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED) {
    await systemSignal(
      store,
      ports,
      contactSignal(contact, DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED, null, {}, 0),
    )
  }
  const workspace = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    contact.workspaceId,
    contact.workspaceId,
  )
  const page = workspace?.unsubscribePage ?? DASHBOARD_UNSUBSCRIBE_PAGE
  return dashboardUnsubscribePage(htmlSafe(page.title), htmlSafe(page.message), page.accent, null)
}

const listed = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value === undefined ? [] : [value]).filter(
    (entry): entry is string => typeof entry === 'string',
  )

export const unsubscribeAnswered = async (
  store: DashboardStore,
  ports: DashboardPorts,
  target: DashboardUnsubscribeTarget,
  form: Record<string, unknown>,
): Promise<string> => {
  const { contact, topicId } = target
  const [action] = listed(form[DASHBOARD_PREFERENCES_ACTION_FIELD])
  const accent = await accentOf(store, contact.workspaceId)
  if (action === DASHBOARD_PREFERENCES_SAVE_VALUE) {
    const kept = new Set(listed(form[DASHBOARD_PREFERENCES_TOPIC_FIELD]))
    const topics = await shownTopics(store, target)
    await changeContact(store, ports.now(), contact, {
      topics: Object.fromEntries(
        topics.map((topic) => [
          topic.id,
          kept.has(topic.id) ? DASHBOARD_TOPIC_CHOICES.OPT_IN : DASHBOARD_TOPIC_CHOICES.OPT_OUT,
        ]),
      ),
    })
    return dashboardUnsubscribePage(
      DASHBOARD_PREFERENCES_SAVED_TITLE,
      DASHBOARD_PREFERENCES_SAVED_MESSAGE,
      accent,
      null,
    )
  }
  const topic =
    topicId && action !== DASHBOARD_PREFERENCES_ALL_VALUE
      ? await store.get(DASHBOARD_COLLECTIONS.TOPICS, contact.workspaceId, topicId)
      : null
  if (!topic) return unsubscribeByToken(store, ports, contact)
  await changeContact(store, ports.now(), contact, {
    topics: { [topic.id]: DASHBOARD_TOPIC_CHOICES.OPT_OUT },
  })
  return dashboardUnsubscribePage(
    DASHBOARD_TOPIC_LEFT_TITLE,
    htmlSafe(dashboardTopicLeftMessage(topic.name)),
    accent,
    null,
  )
}
