import {
  DASHBOARD_UNSUBSCRIBE_HEADER,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_TOPIC_NOT_OPTED_IN,
  DASHBOARD_TOPIC_OPTED_OUT,
  DASHBOARD_TOPIC_PEOPLE_JOINER,
  DASHBOARD_TOPIC_UNSUBSCRIBED,
  dashboardTopicLeftOut,
  dashboardTopicNobody,
  dashboardTopicPerson,
} from '#api/constants/dashboard-email-topics'
import { DASHBOARD_TOPIC_CHOICES } from '#api/constants/dashboard-people'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { unsubscribeHeadersOf, unsubscribeLinkOf } from '#api/lib/dashboard/broadcast-send'
import { contactsByEmail } from '#api/lib/dashboard/contact-rows'
import { refused } from '#api/lib/dashboard/errors'
import { filledSlots } from '#api/lib/dashboard/slots'
import { topicAllows } from '#api/lib/dashboard/topics'
import type {
  DashboardContactRow,
  DashboardContext,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardEmailReaders,
  DashboardTopicReach,
  DashboardTopicalEmail,
  DashboardTopicalInput,
} from '#api/types/interfaces/dashboard-email-topics'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'
import type { DashboardTopicLookups } from '#api/types/types/dashboard-email-topics'

export const topicLeaveOf = (
  topic: DashboardTopicRow,
  contact: DashboardContactRow | null,
): string | null => {
  if (!contact) {
    return topic.defaultSubscription === DASHBOARD_TOPIC_CHOICES.OPT_IN
      ? null
      : DASHBOARD_TOPIC_NOT_OPTED_IN
  }
  if (contact.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED) {
    return DASHBOARD_TOPIC_UNSUBSCRIBED
  }
  if (topicAllows(topic, contact)) return null
  return contact.topics?.[topic.id] === DASHBOARD_TOPIC_CHOICES.OPT_OUT
    ? DASHBOARD_TOPIC_OPTED_OUT
    : DASHBOARD_TOPIC_NOT_OPTED_IN
}

const keyOf = (address: string): string => address.trim().toLowerCase()

export const topicReachOf = async (
  store: DashboardStore,
  workspaceId: string,
  topic: DashboardTopicRow,
  readers: DashboardEmailReaders,
): Promise<DashboardTopicReach> => {
  const everyone = [...readers.to, ...readers.cc, ...readers.bcc]
  const contacts = await contactsByEmail(store, workspaceId, everyone)
  const reasonOf = (address: string): string | null =>
    topicLeaveOf(topic, contacts.get(keyOf(address)) ?? null)
  const kept = (addresses: string[]): string[] =>
    addresses.filter((address) => reasonOf(address) === null)
  const to = kept(readers.to)
  const cc = kept(readers.cc)
  const bcc = kept(readers.bcc)
  const [only] = to
  const alone = to.length === 1 && cc.length === 0 && bcc.length === 0
  return {
    topic,
    to,
    cc,
    bcc,
    left: [...new Set(everyone)].flatMap((address) => {
      const reason = reasonOf(address)
      return reason === null ? [] : [{ address, reason }]
    }),
    sole: alone && only ? (contacts.get(keyOf(only)) ?? null) : null,
  }
}

const topicNamed = async (
  context: DashboardContext,
  topics: DashboardTopicLookups,
  id: string,
): Promise<DashboardTopicRow> => {
  const known =
    topics.get(id) ??
    context.store.get(DASHBOARD_COLLECTIONS.TOPICS, context.actor.workspaceId, id)
  topics.set(id, known)
  const topic = await known
  if (!topic) throw refused(DASHBOARD_REFUSALS.TOPIC_MISSING)
  return topic
}

const ownsUnsubscribe = (headers: Record<string, string>): boolean =>
  Object.keys(headers).some(
    (name) => name.toLowerCase() === DASHBOARD_UNSUBSCRIBE_HEADER.toLowerCase(),
  )

export const topicApplied = async (
  store: DashboardStore,
  ports: DashboardPorts,
  topic: DashboardTopicRow,
  input: DashboardTopicalInput,
): Promise<DashboardTopicalEmail> => {
  const { to, cc, bcc, html, text } = input
  const reach = await topicReachOf(store, topic.workspaceId, topic, input)
  const people = reach.left
    .map((each) => dashboardTopicPerson(each.address, each.reason))
    .join(DASHBOARD_TOPIC_PEOPLE_JOINER)
  const link = reach.sole
    ? await unsubscribeLinkOf(ports, topic.workspaceId, reach.sole.id, topic.id)
    : ''
  const slot = { [DASHBOARD_UNSUBSCRIBE_KEY]: link }
  const body = {
    topicId: topic.id,
    html: html === null ? null : filledSlots(html, slot, true),
    text: text === null ? null : filledSlots(text, slot, false),
  }
  if (reach.to.length === 0) {
    return {
      to,
      cc,
      bcc,
      ...body,
      headers: {},
      note: '',
      unsent: dashboardTopicNobody(topic.name, people),
    }
  }
  return {
    to: reach.to,
    cc: reach.cc,
    bcc: reach.bcc,
    ...body,
    headers: ownsUnsubscribe(input.headers) ? {} : unsubscribeHeadersOf(link),
    note: reach.left.length > 0 ? dashboardTopicLeftOut(topic.name, people) : '',
    unsent: null,
  }
}

export const topicalEmail = async (
  context: DashboardContext,
  topics: DashboardTopicLookups,
  input: DashboardTopicalInput,
): Promise<DashboardTopicalEmail> => {
  const { to, cc, bcc, html, text } = input
  if (!input.topicId) {
    return { to, cc, bcc, html, text, topicId: null, headers: {}, note: '', unsent: null }
  }
  const topic = await topicNamed(context, topics, input.topicId)
  return topicApplied(context.store, context.ports, topic, input)
}
