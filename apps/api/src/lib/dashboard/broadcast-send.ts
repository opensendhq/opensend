import { DASHBOARD_EMAIL_QUEUED_DETAIL, DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { countEmails, emailRoomOf, workspaceNow } from '#api/lib/dashboard/plan-usage'
import {
  DASHBOARD_BODY_END,
  DASHBOARD_BROADCAST_CHUNK,
  DASHBOARD_BROADCASTS_PER_TICK,
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_HEADER,
  DASHBOARD_UNSUBSCRIBE_ONE_CLICK,
  DASHBOARD_UNSUBSCRIBE_POST_HEADER,
  DASHBOARD_UNSUBSCRIBE_PURPOSE,
  DASHBOARD_UNSUBSCRIBE_SEPARATOR,
  DASHBOARD_UNSUBSCRIBE_KEY,
  DASHBOARD_UNSUBSCRIBE_SIGNATURE_LENGTH,
  dashboardUnsubscribeFooterHtml,
  dashboardUnsubscribeFooterText,
} from '#api/constants/dashboard-broadcasts'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_ADDRESS_AT } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { membersOf } from '#api/lib/dashboard/contact-rows'
import { propertiesOf, propertyFallbacks } from '#api/lib/dashboard/properties'
import { topicAllows } from '#api/lib/dashboard/topics'
import { emailPlain } from '#api/lib/dashboard/email-shape'
import { othersNoted } from '#api/lib/dashboard/automation-cap'
import { handOverMany } from '#api/lib/dashboard/hand-over'
import { countMetric } from '#api/lib/dashboard/metrics'
import { sandboxOutcomeOf } from '#api/lib/dashboard/sandbox'
import { filledSlots, slotsIn } from '#api/lib/dashboard/slots'
import type {
  DashboardBroadcastRow,
  DashboardContactRow,
  DashboardEmailRow,
  DashboardOutgoing,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

export const unsubscribeTokenOf = async (
  ports: DashboardPorts,
  workspaceId: string,
  contactId: string,
  topicId: string | null = null,
): Promise<string> => {
  const subject = [workspaceId, contactId, ...(topicId ? [topicId] : [])].join(
    DASHBOARD_UNSUBSCRIBE_SEPARATOR,
  )
  const signature = (await ports.sign(`${DASHBOARD_UNSUBSCRIBE_PURPOSE}${subject}`)).slice(
    0,
    DASHBOARD_UNSUBSCRIBE_SIGNATURE_LENGTH,
  )
  return signature ? [subject, signature].join(DASHBOARD_UNSUBSCRIBE_SEPARATOR) : ''
}

export const unsubscribeLinkOf = async (
  ports: DashboardPorts,
  workspaceId: string,
  contactId: string,
  topicId: string | null = null,
): Promise<string> => {
  if (!ports.apiUrl) return ''
  const token = await unsubscribeTokenOf(ports, workspaceId, contactId, topicId)
  return token ? `${ports.apiUrl}${fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, { token })}` : ''
}

export const unsubscribeHeadersOf = (link: string): Record<string, string> =>
  link
    ? {
        [DASHBOARD_UNSUBSCRIBE_HEADER]: `<${link}>`,
        [DASHBOARD_UNSUBSCRIBE_POST_HEADER]: DASHBOARD_UNSUBSCRIBE_ONE_CLICK,
      }
    : {}

const valuesFor = (
  contact: DashboardContactRow,
  link: string,
  fallbacks: Record<string, string>,
): Record<string, string> => ({
  ...fallbacks,
  ...Object.fromEntries(
    Object.entries(contact.properties ?? {}).map(([key, value]) => [key, String(value)]),
  ),
  [DASHBOARD_FIRST_NAME_KEY]: contact.firstName,
  [DASHBOARD_LAST_NAME_KEY]: contact.lastName,
  [DASHBOARD_EMAIL_KEY]: contact.email,
  [DASHBOARD_UNSUBSCRIBE_KEY]: link,
})

export const bodyWithLink = (
  body: string | null,
  link: string,
  footer: (link: string) => string,
): string | null => {
  if (body === null) return null
  if (!link || slotsIn(body).includes(DASHBOARD_UNSUBSCRIBE_KEY)) return body
  const end = body.toLowerCase().lastIndexOf(DASHBOARD_BODY_END)
  return end < 0
    ? `${body}${footer(link)}`
    : `${body.slice(0, end)}${footer(link)}${body.slice(end)}`
}

const senderDomainOf = (from: string): string =>
  from.split(DASHBOARD_ADDRESS_AT).pop()?.replace('>', '').toLowerCase() ?? ''

const letterFor = async (
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  contact: DashboardContactRow,
  now: number,
  replyTo: string,
  fallbacks: Record<string, string>,
): Promise<DashboardOutgoing> => {
  const link = await unsubscribeLinkOf(
    ports,
    broadcast.workspaceId,
    contact.id,
    broadcast.topicId,
  )
  const html = bodyWithLink(broadcast.html, link, dashboardUnsubscribeFooterHtml)
  const text = bodyWithLink(broadcast.text, link, dashboardUnsubscribeFooterText)
  const values = valuesFor(contact, link, fallbacks)
  const email: DashboardEmailRow = {
    id: ports.id(DASHBOARD_ID_PREFIXES.EMAIL),
    workspaceId: broadcast.workspaceId,
    createdAt: now,
    updatedAt: now,
    from: broadcast.from,
    to: [contact.email],
    subject: filledSlots(broadcast.subject, values, false),
    html: html === null ? null : filledSlots(html, values, true),
    text: text === null ? null : filledSlots(text, values, false),
    status: DASHBOARD_EMAIL_STATUSES.QUEUED,
    mode: DASHBOARD_MODES.LIVE,
    domain: senderDomainOf(broadcast.from),
    broadcastId: broadcast.id,
    providerId: null,
    ...emailPlain(),
    replyTo: broadcast.replyTo || replyTo || null,
    topicId: broadcast.topicId ?? null,
    events: [
      { type: DASHBOARD_EMAIL_STATUSES.QUEUED, at: now, detail: DASHBOARD_EMAIL_QUEUED_DETAIL },
    ],
  }
  return {
    email,
    files: [],
    headers: unsubscribeHeadersOf(link),
    dedupe: `${broadcast.id}.${contact.id}`,
  }
}

const simulatedOnly = (readers: DashboardContactRow[]): boolean =>
  readers.every((contact) => sandboxOutcomeOf(contact.email) !== null)

const firstOfAnotherKind = (readers: DashboardContactRow[]): number => {
  const [first] = readers
  if (!first) return 0
  const simulated = sandboxOutcomeOf(first.email) !== null
  const other = readers.findIndex(
    (contact) => (sandboxOutcomeOf(contact.email) !== null) !== simulated,
  )
  return other < 0 ? readers.length : other
}

export const advanceBroadcast = async (
  store: DashboardStore,
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
): Promise<DashboardBroadcastRow> => {
  const now = ports.now()
  const workspace = await workspaceNow(store, now, broadcast.workspaceId)
  const room = workspace
    ? emailRoomOf(workspace, DASHBOARD_LIMIT_IDS.MARKETING)
    : Number.POSITIVE_INFINITY
  if (room < 1) return broadcast
  const taken = ports.room
    ? await ports.room(broadcast.workspaceId, senderDomainOf(broadcast.from))
    : Number.POSITIVE_INFINITY
  if (taken < 1) return broadcast
  const page = await membersOf(store, broadcast.workspaceId, broadcast.audienceId, {
    status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    limit: Math.min(DASHBOARD_BROADCAST_CHUNK, room, taken),
    offset: broadcast.cursor,
  })
  if (page.read === 0) {
    return store.put(DASHBOARD_COLLECTIONS.BROADCASTS, {
      ...broadcast,
      updatedAt: now,
      status: DASHBOARD_BROADCAST_STATUSES.SENT,
      sentAt: broadcast.sentAt ?? now,
    })
  }
  const replyTo = workspace?.replyTo ?? ''
  const topic = broadcast.topicId
    ? await store.get(DASHBOARD_COLLECTIONS.TOPICS, broadcast.workspaceId, broadcast.topicId)
    : null
  const readers = broadcast.topicId
    ? page.rows.filter((contact) => topicAllows(topic, contact))
    : page.rows
  if (!ports.deliverMany && !simulatedOnly(readers)) return broadcast
  const fallbacks = propertyFallbacks(await propertiesOf(store, broadcast.workspaceId))
  const going = ports.room ? readers.slice(0, firstOfAnotherKind(readers)) : readers
  const batch = await Promise.all(
    going.map((contact) => letterFor(ports, broadcast, contact, now, replyTo, fallbacks)),
  )
  const handed =
    batch.length > 0
      ? await handOverMany(store, ports, batch, {
          opens: broadcast.openTracking,
          clicks: broadcast.clickTracking,
        })
      : null
  const results = handed?.results ?? []
  if (
    results.length > 0 &&
    results.every((result) => !result?.accepted && result?.unreachable && !result?.deferred)
  ) {
    return broadcast
  }
  const deferredAt = results.findIndex((result) => result?.deferred)
  const cutAt = going.length < readers.length ? going.length : -1
  const waitingAt = deferredAt < 0 ? cutAt : deferredAt
  const reached = waitingAt < 0 ? readers.length : waitingAt
  const waiting = waitingAt < 0 ? undefined : readers[waitingAt]
  const row = waiting ? page.rows.indexOf(waiting) : -1
  const read = row < 0 ? page.read : (page.places?.[row] ?? row)
  const accepted = (handed?.batch ?? []).slice(0, reached).flatMap(({ email }, index) => {
    const result = results[index]
    return result?.accepted
      ? [
          {
            ...email,
            status: result.status ?? DASHBOARD_EMAIL_STATUSES.QUEUED,
            providerId: result.providerId ?? null,
          },
        ]
      : []
  })
  if (accepted.length > 0) {
    await store.putMany(DASHBOARD_COLLECTIONS.EMAILS, accepted)
    await othersNoted(store, broadcast.workspaceId, accepted, now)
    const real = accepted.filter((row) => row.mode !== DASHBOARD_MODES.TEST).length
    await countEmails(store, ports, broadcast.workspaceId, DASHBOARD_LIMIT_IDS.MARKETING, [
      { id: `${broadcast.id}.${broadcast.cursor}`, count: real },
    ])
    if (real > 0) {
      await countMetric(store, now, broadcast.workspaceId, accepted[0]?.domain ?? '', {
        sent: real,
      })
    }
  }
  const cursor = broadcast.cursor + read
  const done = cursor >= page.total
  return store.put(DASHBOARD_COLLECTIONS.BROADCASTS, {
    ...broadcast,
    updatedAt: now,
    status: done ? DASHBOARD_BROADCAST_STATUSES.SENT : DASHBOARD_BROADCAST_STATUSES.SENDING,
    sentAt: done ? now : null,
    cursor,
    recipients: (broadcast.cursor === 0 ? 0 : broadcast.recipients) + accepted.length,
    failed: broadcast.failed + (reached - accepted.length),
  })
}

export const advanceDueBroadcasts = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const now = ports.now()
  const waiting = [
    ...(await store.findMany(
      DASHBOARD_COLLECTIONS.BROADCASTS,
      'status',
      DASHBOARD_BROADCAST_STATUSES.SENDING,
    )),
    ...(await store.findMany(
      DASHBOARD_COLLECTIONS.BROADCASTS,
      'status',
      DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
    )),
  ]
  const due = waiting
    .filter((broadcast) => (broadcast.scheduledAt ?? 0) <= now)
    .slice(0, DASHBOARD_BROADCASTS_PER_TICK)
  for (const broadcast of due) await advanceBroadcast(store, ports, broadcast)
  return due.length
}
