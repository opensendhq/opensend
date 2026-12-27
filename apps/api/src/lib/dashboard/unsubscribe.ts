import {
  DASHBOARD_PREFERENCES_ACTION_FIELD,
  DASHBOARD_PREFERENCES_ALL_VALUE,
  DASHBOARD_PREFERENCES_MESSAGE,
  DASHBOARD_PREFERENCES_SAVE_VALUE,
  DASHBOARD_PREFERENCES_SAVED_MESSAGE,
  DASHBOARD_PREFERENCES_SAVED_TITLE,
  DASHBOARD_PREFERENCES_TITLE,
  DASHBOARD_PREFERENCES_TOPIC_FIELD,
  DASHBOARD_RESUBSCRIBED_MESSAGE,
  DASHBOARD_RESUBSCRIBED_TITLE,
  DASHBOARD_TOPIC_LEFT_TITLE,
  DASHBOARD_UNSUBSCRIBE_AGAIN_VALUE,
  DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE,
  DASHBOARD_UNSUBSCRIBE_ASK_TITLE,
  DASHBOARD_UNSUBSCRIBE_GONE_MESSAGE,
  DASHBOARD_UNSUBSCRIBE_GONE_TITLE,
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_REASON_FIELD,
  DASHBOARD_UNSUBSCRIBE_REASON_VALUE,
  DASHBOARD_UNSUBSCRIBE_SEPARATOR,
  DASHBOARD_UNSUBSCRIBE_THANKS_MESSAGE,
  DASHBOARD_UNSUBSCRIBE_THANKS_TITLE,
  DASHBOARD_UNSUBSCRIBE_TOPIC_PARTS,
  dashboardPreferencesPage,
  dashboardTopicLeftMessage,
  dashboardUnsubscribeAction,
  dashboardUnsubscribeAgain,
  dashboardUnsubscribeDone,
  dashboardUnsubscribePage,
} from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_HTTPS } from '#api/constants/dashboard'
import {
  DASHBOARD_HEX_COLOR,
  DASHBOARD_UNSUBSCRIBE_PAGE,
  DASHBOARD_UNSUBSCRIBE_PLAIN_LOOK,
} from '#api/constants/dashboard-defaults'
import { unsubscribeTokenOf } from '#api/lib/dashboard/broadcast-send'
import { DASHBOARD_SYSTEM_EVENTS } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_VISIBILITIES,
  DASHBOARD_UNSUBSCRIBE_REASONS,
} from '#api/constants/dashboard-people'
import { DASHBOARD_COLLECTIONS, DASHBOARD_CONTACT_STATUSES } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { begun } from '#api/lib/dashboard/ask-once'
import { listenersIn, systemSignals } from '#api/lib/dashboard/automation-engine'
import {
  changeContact,
  contactSignal,
  contactSignalsOf,
  unsubscribeContact,
} from '#api/lib/dashboard/contact-rows'
import { pictureAddressOf, pictureKeyOf } from '#api/lib/dashboard/pictures'
import { sameText } from '#api/lib/dashboard/seal'
import { htmlSafe } from '#api/lib/dashboard/slots'
import { topicChoiceOf } from '#api/lib/dashboard/people-views'
import { topicsOf } from '#api/lib/dashboard/topics'
import type {
  DashboardContactRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardTopicRow,
  DashboardUnsubscribeShown,
  DashboardUnsubscribeTarget,
} from '#api/types/interfaces/dashboard-people'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import type { DashboardUnsubscribeReason } from '#api/types/types/dashboard-people'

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

const securedAddress = (address: string): boolean => {
  try {
    return new URL(address).protocol === DASHBOARD_HTTPS
  } catch {
    return false
  }
}

const hostedLogoOf = (ports: DashboardPorts, key: string | null): string | null => {
  const address = pictureAddressOf(ports, key)
  if (!address || pictureKeyOf(ports, address) !== key || !securedAddress(address)) return null
  return htmlSafe(address)
}

const shownOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
): Promise<DashboardUnsubscribeShown> => {
  const workspace = await store.recent(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  const page = workspace?.unsubscribePage ?? DASHBOARD_UNSUBSCRIBE_PAGE
  return {
    page: {
      ...page,
      title: htmlSafe(page.title),
      message: htmlSafe(page.message),
      button: htmlSafe(page.button),
    },
    look: {
      accent: DASHBOARD_HEX_COLOR.test(page.accent)
        ? page.accent
        : DASHBOARD_UNSUBSCRIBE_PAGE.accent,
      name: htmlSafe(workspace?.name ?? ''),
      picture: page.showLogo ? hostedLogoOf(ports, workspace?.image ?? null) : null,
      showLogo: page.showLogo,
    },
  }
}

const askPage = ({ look }: DashboardUnsubscribeShown): string =>
  dashboardUnsubscribePage(
    look,
    DASHBOARD_UNSUBSCRIBE_ASK_TITLE,
    DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE,
    dashboardUnsubscribeAction(DASHBOARD_UNSUBSCRIBE_LABEL, ''),
  )

const donePage = ({ page, look }: DashboardUnsubscribeShown): string =>
  dashboardUnsubscribePage(look, page.title, page.message, dashboardUnsubscribeDone(page))

const thanksPage = ({ page, look }: DashboardUnsubscribeShown): string =>
  dashboardUnsubscribePage(
    look,
    DASHBOARD_UNSUBSCRIBE_THANKS_TITLE,
    DASHBOARD_UNSUBSCRIBE_THANKS_MESSAGE,
    dashboardUnsubscribeAgain(page.button),
  )

const subscribedPage = ({ look }: DashboardUnsubscribeShown): string =>
  dashboardUnsubscribePage(
    look,
    DASHBOARD_RESUBSCRIBED_TITLE,
    DASHBOARD_RESUBSCRIBED_MESSAGE,
    dashboardUnsubscribeAction(DASHBOARD_UNSUBSCRIBE_LABEL, DASHBOARD_PREFERENCES_ALL_VALUE),
  )

export const unsubscribeGonePage = (): string =>
  dashboardUnsubscribePage(
    DASHBOARD_UNSUBSCRIBE_PLAIN_LOOK,
    DASHBOARD_UNSUBSCRIBE_GONE_TITLE,
    DASHBOARD_UNSUBSCRIBE_GONE_MESSAGE,
    '',
  )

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
  ports: DashboardPorts,
  target: DashboardUnsubscribeTarget,
): Promise<string> => {
  const [shown, topics] = await Promise.all([
    shownOf(store, ports, target.contact.workspaceId),
    shownTopics(store, target),
  ])
  if (topics.length === 0) return askPage(shown)
  return dashboardPreferencesPage(
    shown.look,
    DASHBOARD_PREFERENCES_TITLE,
    DASHBOARD_PREFERENCES_MESSAGE,
    topics.map((topic) => ({
      id: htmlSafe(topic.id),
      name: htmlSafe(topic.name),
      description: htmlSafe(topic.description),
      on: topicChoiceOf(topic, target.contact) === DASHBOARD_TOPIC_CHOICES.OPT_IN,
    })),
  )
}

const leaveEverything = async (
  teller: DashboardTeller,
  contact: DashboardContactRow,
  shown: DashboardUnsubscribeShown,
): Promise<string> => {
  const { store, ports, defer } = teller
  const listeners = begun(listenersIn(store, contact.workspaceId))
  const left = await unsubscribeContact(store, ports.now(), contact, teller)
  if (left && left.before.status !== DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED) {
    const name = DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED
    const signals = [contactSignal(left.after, name, null, {}, 0)]
    await systemSignals(store, ports, signals, { listeners, defer })
  }
  return donePage(shown)
}

const subscribeAgain = async (
  teller: DashboardTeller,
  contact: DashboardContactRow,
  shown: DashboardUnsubscribeShown,
): Promise<string> => {
  const { store, ports, defer } = teller
  if (contact.status !== DASHBOARD_CONTACT_STATUSES.SUBSCRIBED) {
    const listeners = begun(listenersIn(store, contact.workspaceId))
    const revision = await changeContact(
      store,
      ports.now(),
      contact,
      { status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED },
      teller,
    )
    const signals = revision ? contactSignalsOf(revision.before, revision.after, 0) : []
    await systemSignals(store, ports, signals, { listeners, defer })
  }
  return subscribedPage(shown)
}

const reasonOf = (answer: string | undefined): DashboardUnsubscribeReason | null =>
  valuesOf(DASHBOARD_UNSUBSCRIBE_REASONS).find((reason) => reason === answer) ?? null

const reasonGiven = async (
  teller: DashboardTeller,
  contact: DashboardContactRow,
  shown: DashboardUnsubscribeShown,
  answer: string | undefined,
): Promise<string> => {
  if (contact.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED) return subscribedPage(shown)
  const reason = reasonOf(answer)
  if (reason) {
    const { store, ports } = teller
    await changeContact(store, ports.now(), contact, { unsubscribeReason: reason }, teller)
  }
  return thanksPage(shown)
}

const listed = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value === undefined ? [] : [value]).filter(
    (entry): entry is string => typeof entry === 'string',
  )

export const unsubscribeAnswered = async (
  teller: DashboardTeller,
  target: DashboardUnsubscribeTarget,
  form: Record<string, unknown>,
): Promise<string> => {
  const { store, ports } = teller
  const { contact, topicId } = target
  const [action] = listed(form[DASHBOARD_PREFERENCES_ACTION_FIELD])
  const shown = await shownOf(store, ports, contact.workspaceId)
  if (action === DASHBOARD_UNSUBSCRIBE_AGAIN_VALUE) {
    return subscribeAgain(teller, contact, shown)
  }
  if (action === DASHBOARD_UNSUBSCRIBE_REASON_VALUE) {
    const [answer] = listed(form[DASHBOARD_UNSUBSCRIBE_REASON_FIELD])
    return reasonGiven(teller, contact, shown, answer)
  }
  if (action === DASHBOARD_PREFERENCES_SAVE_VALUE) {
    const kept = new Set(listed(form[DASHBOARD_PREFERENCES_TOPIC_FIELD]))
    const topics = await shownTopics(store, target)
    await changeContact(
      store,
      ports.now(),
      contact,
      {
        topics: Object.fromEntries(
          topics.map((topic) => [
            topic.id,
            kept.has(topic.id) ? DASHBOARD_TOPIC_CHOICES.OPT_IN : DASHBOARD_TOPIC_CHOICES.OPT_OUT,
          ]),
        ),
      },
      teller,
    )
    return dashboardUnsubscribePage(
      shown.look,
      DASHBOARD_PREFERENCES_SAVED_TITLE,
      DASHBOARD_PREFERENCES_SAVED_MESSAGE,
      '',
    )
  }
  const topic =
    topicId && action !== DASHBOARD_PREFERENCES_ALL_VALUE
      ? await store.get(DASHBOARD_COLLECTIONS.TOPICS, contact.workspaceId, topicId)
      : null
  if (!topic) return leaveEverything(teller, contact, shown)
  await changeContact(
    store,
    ports.now(),
    contact,
    { topics: { [topic.id]: DASHBOARD_TOPIC_CHOICES.OPT_OUT } },
    teller,
  )
  return dashboardUnsubscribePage(
    shown.look,
    DASHBOARD_TOPIC_LEFT_TITLE,
    htmlSafe(dashboardTopicLeftMessage(topic.name)),
    '',
  )
}
