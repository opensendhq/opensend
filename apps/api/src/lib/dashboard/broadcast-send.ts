import {
  DASHBOARD_BODY_FIELDS,
  DASHBOARD_EMAIL_QUEUED_DETAIL,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_SENDER_LOOK_MS,
} from '#api/constants/dashboard'
import {
  emailRoomOf,
  limitLookAt,
  settleEmails,
  takeEmails,
  workspaceStored,
} from '#api/lib/dashboard/plan-usage'
import {
  DASHBOARD_BODY_END,
  DASHBOARD_BROADCAST_ASIDE_GROUPS,
  DASHBOARD_BROADCAST_CHARS_AT_ONCE,
  DASHBOARD_BROADCAST_CHUNK,
  DASHBOARD_BROADCAST_EMAIL_SALT,
  DASHBOARD_BROADCAST_GIVE_UP_MS,
  DASHBOARD_BROADCAST_LANES,
  DASHBOARD_BROADCAST_LEASE_MS,
  DASHBOARD_BROADCAST_PAGES,
  DASHBOARD_BROADCAST_ROOM_ROUNDS,
  DASHBOARD_BROADCAST_ROUNDS_MS,
  DASHBOARD_BROADCAST_ROUNDS_PER_TICK,
  DASHBOARD_BROADCAST_SENDER_GONE,
  DASHBOARD_BROADCAST_STANDING_LOOK_MS,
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
import { DASHBOARD_LETTER_REFUSED } from '#api/constants/dashboard-emails'
import { dashboardMembershipId } from '#api/constants/dashboard-people'
import {
  DASHBOARD_SENDS_UNCONNECTED,
  DASHBOARD_SERVICE_ROOM_ENDLESS,
} from '#api/constants/dashboard-service-sends'
import {
  DASHBOARD_BROADCAST_PAUSE_REASONS,
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { begun } from '#api/lib/dashboard/ask-once'
import { dashboardKeyedId } from '#api/lib/dashboard/ports'
import { propertiesOf, propertyFallbacks } from '#api/lib/dashboard/properties'
import { topicAllows } from '#api/lib/dashboard/topics'
import { emailPlain } from '#api/lib/dashboard/email-shape'
import { othersNoted } from '#api/lib/dashboard/automation-cap'
import { handOverMany } from '#api/lib/dashboard/hand-over'
import { countMetric } from '#api/lib/dashboard/metrics'
import { sandboxOutcomeOf } from '#api/lib/dashboard/sandbox'
import { senderAwaited, senderDomainName, senderVerified } from '#api/lib/dashboard/sender'
import { countedOf, neverLeft } from '#api/lib/dashboard/email-shape'
import { listedRow, listedTold } from '#api/lib/dashboard/recipient-outcomes'
import { sentRowsKept } from '#api/lib/dashboard/sent-rows'
import { tellerFrom } from '#api/lib/dashboard/teller'
import { isInvalidInput } from '#api/lib/dashboard/errors'
import { charactersOf, letterThatFits } from '#api/lib/dashboard/letter-size'
import { filledSlots, filledSubject, slotsIn } from '#api/lib/dashboard/slots'
import { createLog } from '#api/lib/log'
import type {
  DashboardBroadcastRow,
  DashboardContactRow,
  DashboardEmailRow,
  DashboardEmailTaking,
  DashboardOutgoing,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBroadcastCut,
  DashboardBroadcastGroup,
  DashboardBroadcastLetter,
  DashboardBroadcastOutcome,
  DashboardBroadcastRound,
  DashboardBroadcastShare,
  DashboardBroadcastTurn,
  DashboardBroadcastWriting,
} from '#api/types/interfaces/dashboard-broadcasts'
import type { DashboardFieldValue } from '#api/types/types/dashboard'
import type { DashboardMembershipRow } from '#api/types/interfaces/dashboard-people'

const log = createLog(DASHBOARD_LOG_SCOPE)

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

const letterFor = async (
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  contact: DashboardContactRow,
  id: string,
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
    id,
    workspaceId: broadcast.workspaceId,
    createdAt: now,
    updatedAt: now,
    from: broadcast.from,
    to: [contact.email],
    subject: filledSubject(broadcast.subject, values),
    ...letterThatFits({
      html: html === null ? null : filledSlots(html, values, true),
      text: text === null ? null : filledSlots(text, values, false),
    }),
    status: DASHBOARD_EMAIL_STATUSES.QUEUED,
    mode: DASHBOARD_MODES.LIVE,
    domain: senderDomainName(broadcast.from),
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

const simulated = (contact: DashboardContactRow): boolean =>
  sandboxOutcomeOf(contact.email) !== null

const emailIdOf = (broadcastId: string, contactId: string): Promise<string> =>
  dashboardKeyedId(
    DASHBOARD_ID_PREFIXES.EMAIL,
    `${DASHBOARD_BROADCAST_EMAIL_SALT}${broadcastId}\n${contactId}`,
  )

const lanesOf = (
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  { lanes, characters }: DashboardBroadcastShare,
): number => {
  if (ports.room) return 1
  const fits = Math.floor(characters / (charactersOf(broadcast) * DASHBOARD_BROADCAST_CHUNK))
  return Math.max(1, Math.min(lanes, fits))
}

const rested = async (
  store: DashboardStore,
  broadcast: DashboardBroadcastRow,
  now: number,
  set: Record<string, unknown>,
  when: Record<string, DashboardFieldValue> = {},
): Promise<DashboardBroadcastRound> => ({
  broadcast: await store.amend(
    DASHBOARD_COLLECTIONS.BROADCASTS,
    broadcast.workspaceId,
    broadcast.id,
    { at: now, when: { ...when, dueAt: broadcast.dueAt }, set },
  ),
  more: false,
})

const readerOf = async (
  store: DashboardStore,
  broadcast: DashboardBroadcastRow,
): Promise<(contact: DashboardContactRow) => boolean> => {
  const topic = broadcast.topicId
    ? await store.get(DASHBOARD_COLLECTIONS.TOPICS, broadcast.workspaceId, broadcast.topicId)
    : null
  return (contact) =>
    contact.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED &&
    (!broadcast.topicId || topicAllows(topic, contact))
}

const peopleOf = async (
  store: DashboardStore,
  workspaceId: string,
  ids: string[],
): Promise<Map<string, DashboardContactRow>> =>
  new Map(
    (await store.getMany(DASHBOARD_COLLECTIONS.CONTACTS, workspaceId, ids)).map((contact) => [
      contact.id,
      contact,
    ]),
  )

const groupsOf = (ids: string[]): string[][] =>
  Array.from({ length: Math.ceil(ids.length / DASHBOARD_BROADCAST_CHUNK) }, (_, index) =>
    ids.slice(index * DASHBOARD_BROADCAST_CHUNK, (index + 1) * DASHBOARD_BROADCAST_CHUNK),
  )

const cutTo = (groups: string[][], lanes: number, room: number): DashboardBroadcastCut => {
  const taken: string[][] = []
  const rest: string[][] = []
  let left = room
  for (const [index, group] of groups.entries()) {
    const fits = index < lanes ? group.slice(0, left) : []
    left -= fits.length
    if (fits.length > 0) taken.push(fits)
    if (fits.length < group.length) rest.push(group.slice(fits.length))
  }
  return { taken, rest }
}

const turnAgain = async (
  store: DashboardStore,
  broadcast: DashboardBroadcastRow,
  groups: string[][],
  lanes: number,
  room: number,
): Promise<DashboardBroadcastTurn> => {
  const { taken, rest } = cutTo(groups, lanes, room)
  return {
    groups: taken,
    rest,
    people: await peopleOf(store, broadcast.workspaceId, taken.flat()),
    after: broadcast.after,
    more: true,
    full: taken.length === 0 && rest.length > 0,
  }
}

const nextTurn = async (
  store: DashboardStore,
  broadcast: DashboardBroadcastRow,
  reads: (contact: DashboardContactRow) => boolean,
  lanes: number,
  room: number,
): Promise<DashboardBroadcastTurn> => {
  const { workspaceId, audienceId } = broadcast
  const most = lanes * DASHBOARD_BROADCAST_CHUNK
  const limit = Math.min(most, room)
  const reading: DashboardMembershipRow[] = []
  const people = new Map<string, DashboardContactRow>()
  let { after } = broadcast
  let more = true
  for (let page = 0; more && page < DASHBOARD_BROADCAST_PAGES; page += 1) {
    if (reading.length >= Math.max(limit, 1)) break
    const found = await store.walk(DASHBOARD_COLLECTIONS.MEMBERSHIPS, {
      workspaceId,
      prefix: dashboardMembershipId(audienceId, ''),
      after,
      filters: { status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED },
      limit: most + 1,
    })
    const members = found.slice(0, most)
    const contacts = await peopleOf(
      store,
      workspaceId,
      members.map((member) => member.contactId),
    )
    for (const member of members) {
      const contact = contacts.get(member.contactId)
      if (!contact || !reads(contact)) continue
      reading.push(member)
      people.set(contact.id, contact)
    }
    after = members.at(-1)?.id ?? after
    more = found.length > most
  }
  const fitting = reading.slice(0, limit)
  const cut = fitting.length < reading.length
  return {
    groups: groupsOf(fitting.map((member) => member.contactId)),
    rest: [],
    people,
    after: cut ? (fitting.at(-1)?.id ?? broadcast.after) : after,
    more: cut || more,
    full: cut && fitting.length === 0,
  }
}

const turnOf = async (
  store: DashboardStore,
  broadcast: DashboardBroadcastRow,
  reads: (contact: DashboardContactRow) => boolean,
  lanes: number,
  room: number,
): Promise<DashboardBroadcastTurn> => {
  if (broadcast.going.length > 0) {
    return turnAgain(store, broadcast, broadcast.going, lanes, room)
  }
  const aside = groupsOf(Object.keys(broadcast.aside ?? {}))
  const next =
    aside.length < DASHBOARD_BROADCAST_ASIDE_GROUPS
      ? await nextTurn(store, broadcast, reads, lanes, room)
      : null
  if (next && (aside.length === 0 || next.groups.length > 0 || next.more)) return next
  return {
    ...(await turnAgain(store, broadcast, aside, lanes, room)),
    rest: [],
    after: next?.after ?? broadcast.after,
    more: next === null,
  }
}

const asideAfter = (
  broadcast: DashboardBroadcastRow,
  turn: DashboardBroadcastTurn,
  tried: string[],
  outcomes: DashboardBroadcastOutcome[],
  now: number,
): Record<string, number> => {
  const before = broadcast.aside ?? {}
  const waiting = new Set(outcomes.flatMap((outcome) => outcome.waiting))
  const settled = new Set(tried.filter((id) => !waiting.has(id)))
  return Object.fromEntries([
    ...Object.entries(before).filter(([id]) => !settled.has(id)),
    ...outcomes
      .flatMap((outcome) => outcome.lost)
      .map((id): [string, number] => [id, before[id] ?? now])
      .filter(([, since]) => turn.more || now - since < DASHBOARD_BROADCAST_GIVE_UP_MS),
  ])
}

const letterOrNone = async (
  ...given: Parameters<typeof letterFor>
): Promise<DashboardOutgoing | null> => {
  try {
    return await letterFor(...given)
  } catch (cause) {
    if (isInvalidInput(cause)) return null
    throw cause
  }
}

const groupsWritten = async (
  store: DashboardStore,
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  groups: string[][],
  readers: Map<string, DashboardContactRow>,
  replyTo: string,
  now: number,
  characters: number,
): Promise<DashboardBroadcastWriting> => {
  const ids = new Map(
    await Promise.all(
      [...readers.keys()].map(
        async (id): Promise<[string, string]> => [id, await emailIdOf(broadcast.id, id)],
      ),
    ),
  )
  const stored = new Set(
    (
      await store.getMany(
        DASHBOARD_COLLECTIONS.EMAILS,
        broadcast.workspaceId,
        [...ids.values()],
        DASHBOARD_BODY_FIELDS,
      )
    ).map((email) => email.id),
  )
  const fallbacks = propertyFallbacks(await propertiesOf(store, broadcast.workspaceId))
  const written: DashboardBroadcastGroup[] = []
  const later: string[][] = []
  let room = characters
  for (const people of groups) {
    const there = people.flatMap((id) => readers.get(id) ?? [])
    const unsent = there.filter((contact) => !stored.has(ids.get(contact.id) ?? ''))
    const letters: DashboardBroadcastLetter[] = []
    const putOff = new Set<string>()
    for (const contact of unsent) {
      if (room <= 0) {
        putOff.add(contact.id)
        continue
      }
      const id = ids.get(contact.id) ?? ''
      const outgoing = await letterOrNone(ports, broadcast, contact, id, now, replyTo, fallbacks)
      if (!outgoing) continue
      room -= charactersOf(outgoing.email)
      letters.push({ contactId: contact.id, outgoing })
    }
    if (putOff.size > 0) later.push([...putOff])
    const unfit = unsent.length - letters.length - putOff.size
    written.push({
      people: people.filter((id) => !putOff.has(id)),
      stored: there.length - unsent.length,
      unfit,
      refusal: unfit > 0 ? DASHBOARD_LETTER_REFUSED.detail : '',
      letters,
    })
  }
  return { groups: written, later }
}

const groupRefused = (group: DashboardBroadcastGroup): DashboardBroadcastGroup => ({
  ...group,
  unfit: group.unfit + group.letters.length,
  refusal: DASHBOARD_BROADCAST_SENDER_GONE,
  letters: [],
})

const groupHandedOver = async (
  store: DashboardStore,
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  group: DashboardBroadcastGroup,
): Promise<DashboardBroadcastOutcome> => {
  const { people, letters, unfit, refusal } = group
  if (letters.length === 0) {
    return {
      waiting: [],
      waitsFor: '',
      stands: false,
      refusal,
      lost: [],
      reached: group.stored,
      failed: 0,
      unfit,
      kept: 0,
      rows: [],
    }
  }
  try {
    const { batch, results = [] } = await handOverMany(
      store,
      ports,
      letters.map((letter) => letter.outgoing),
      { opens: broadcast.openTracking, clicks: broadcast.clickTracking },
    )
    const now = ports.now()
    const taken = batch.flatMap(({ email }, index) => {
      const result = results[index]
      if (result?.listed) return [listedRow(ports, email, result.detail, now)]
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
    const { added, lost: unkept } = await sentRowsKept(store, taken)
    const gone = new Map(unkept.map((email) => [email.id, email]))
    const blocked = added.filter(neverLeft).length
    const listed = new Set(
      batch.flatMap(({ email }, index) => (results[index]?.listed ? [email.id] : [])),
    )
    await listedTold(
      tellerFrom(store, ports),
      broadcast.workspaceId,
      added.filter(({ id }) => listed.has(id)),
    )
    const waiting = letters.flatMap(({ contactId }, index) =>
      results[index]?.deferred ? [contactId] : [],
    )
    const unreached = letters.flatMap(({ contactId }, index) =>
      results[index]?.unreachable && !results[index].deferred ? [contactId] : [],
    )
    const unstored = new Map(
      letters.flatMap(({ contactId, outgoing }): [string, DashboardEmailRow][] => {
        const email = gone.get(outgoing.email.id)
        return email ? [[contactId, email]] : []
      }),
    )
    const waits = results.find((result) => result?.waitsFor)
    const refused = results.findLast((result) => result && !result.accepted && !result.deferred)
    return {
      waiting,
      waitsFor: waits?.waitsFor ?? '',
      stands: waits?.stands ?? false,
      refusal: refused?.detail || refusal,
      lost: [...unreached, ...unstored.keys()],
      reached: group.stored + taken.length - unkept.length - blocked,
      failed: letters.length - taken.length - waiting.length - unreached.length + blocked,
      unfit,
      kept: added.length,
      rows: added,
      unkept: unstored,
    }
  } catch (cause) {
    log.error('broadcast_group_failed', { broadcastId: broadcast.id, cause })
    return {
      waiting: people,
      waitsFor: '',
      stands: false,
      refusal: '',
      lost: [],
      reached: 0,
      failed: 0,
      unfit: 0,
      kept: 0,
      rows: [],
    }
  }
}

const outcomesCounted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  taking: DashboardEmailTaking | null,
  rows: DashboardEmailRow[],
  now: number,
): Promise<void> => {
  const real = rows
    .filter((row) => row.mode !== DASHBOARD_MODES.TEST)
    .reduce((sum, row) => sum + countedOf(row), 0)
  await Promise.all([
    taking ? settleEmails(store, ports, taking, real) : null,
    rows.length > 0 ? othersNoted(store, broadcast.workspaceId, rows, now) : null,
    real > 0
      ? countMetric(store, now, broadcast.workspaceId, senderDomainName(broadcast.from), {
          sent: real,
        })
      : null,
  ])
}

const serviceWaitNoted = (
  { id, workspaceId, pausedReason }: DashboardBroadcastRow,
  reason: string,
): Partial<DashboardBroadcastRow> => {
  const { SERVICE } = DASHBOARD_BROADCAST_PAUSE_REASONS
  if (pausedReason !== SERVICE) {
    log.warn('broadcast_waits_for_service', {
      workspaceId,
      broadcastId: id,
      ...(reason ? { reason } : {}),
    })
  }
  return { pausedReason: SERVICE, pausedDetail: reason }
}

const advanceBroadcast = async (
  store: DashboardStore,
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  share: DashboardBroadcastShare,
): Promise<DashboardBroadcastRound> => {
  const now = ports.now()
  const { workspaceId } = broadcast
  const workspace = await workspaceStored(store, now, workspaceId)
  if (!workspace) return { broadcast: null, more: false }
  const waitsForLimit = (): Promise<DashboardBroadcastRound> =>
    rested(store, broadcast, now, {
      pausedReason: DASHBOARD_BROADCAST_PAUSE_REASONS.LIMIT,
      pausedDetail: '',
      dueAt: limitLookAt(workspace, now),
    })
  const waitsBecause = (reason: string): Promise<DashboardBroadcastRound> =>
    rested(store, broadcast, now, { dueAt: now, ...serviceWaitNoted(broadcast, reason) })
  const taken = ports.room
    ? await ports.room(workspaceId, senderDomainName(broadcast.from))
    : DASHBOARD_SERVICE_ROOM_ENDLESS
  if (taken.left < 1) return waitsBecause(taken.waitsFor)
  const lanes = lanesOf(ports, broadcast, share)
  const room = Math.min(emailRoomOf(workspace, DASHBOARD_LIMIT_IDS.MARKETING), taken.left)
  const sender = ports.deliverMany
    ? begun(senderVerified(store, workspaceId, broadcast.from))
    : null
  const reads = await readerOf(store, broadcast)
  const turn = await turnOf(store, broadcast, reads, lanes, room)
  if (turn.full) return waitsForLimit()
  const readers = new Map(
    turn.groups.flat().flatMap((id): [string, DashboardContactRow][] => {
      const contact = turn.people.get(id)
      return contact && reads(contact) ? [[id, contact]] : []
    }),
  )
  const waitsForService =
    (!ports.deliverMany || Boolean(ports.bulkRefusal)) &&
    [...readers.values()].some((contact) => !simulated(contact))
  if (waitsForService) return waitsBecause(ports.bulkRefusal ?? DASHBOARD_SENDS_UNCONNECTED)
  const allowed = sender === null || (await sender) !== null
  const unverifiedSince = allowed ? null : (broadcast.unverifiedSince ?? now)
  if (
    unverifiedSince !== null &&
    (await senderAwaited(store, workspaceId, broadcast.from, now - unverifiedSince))
  ) {
    return rested(store, broadcast, now, {
      unverifiedSince,
      pausedReason: DASHBOARD_BROADCAST_PAUSE_REASONS.SENDER,
      pausedDetail: '',
      dueAt: now + DASHBOARD_SENDER_LOOK_MS,
    })
  }
  const begins = broadcast.status !== DASHBOARD_BROADCAST_STATUSES.SENDING
  const beginning = begins
    ? { status: DASHBOARD_BROADCAST_STATUSES.SENDING, recipients: 0, failed: 0, failedDetail: '' }
    : {}
  const started = await rested(
    store,
    broadcast,
    now,
    {
      ...beginning,
      pausedReason: null,
      pausedDetail: '',
      unverifiedSince,
      dueAt: now + DASHBOARD_BROADCAST_LEASE_MS,
      after: turn.after,
      going: [...turn.groups, ...turn.rest],
    },
    begins ? { updatedAt: broadcast.updatedAt } : {},
  )
  const held = started.broadcast
  if (!held) return started
  const { groups: written, later } = await groupsWritten(
    store,
    ports,
    held,
    turn.groups,
    readers,
    workspace.replyTo ?? '',
    now,
    share.characters,
  )
  const groups = allowed ? written : written.map(groupRefused)
  const rest = [...later, ...turn.rest]
  const asked = groups
    .flatMap((group) => group.letters)
    .filter(({ contactId }) => {
      const contact = readers.get(contactId)
      return contact !== undefined && !simulated(contact)
    }).length
  const taking =
    asked > 0
      ? await takeEmails(store, ports, workspaceId, DASHBOARD_LIMIT_IDS.MARKETING, asked)
      : null
  if (asked > 0 && !taking) return rested(store, held, now, { dueAt: now })
  const outcomes = await Promise.all(
    groups.map((group) => groupHandedOver(store, ports, held, group)),
  )
  const tried = groups.flatMap((group) => group.people)
  const aside = asideAfter(held, turn, tried, outcomes, now)
  const givenUp = outcomes
    .flatMap((outcome) => [...(outcome.unkept ?? [])])
    .flatMap(([id, email]) => (aside[id] === undefined ? [email] : []))
  await outcomesCounted(
    store,
    ports,
    held,
    taking,
    [...outcomes.flatMap((outcome) => outcome.rows), ...givenUp],
    now,
  )
  const waiting = outcomes.map((outcome) => outcome.waiting).filter((people) => people.length > 0)
  const lost = outcomes.flatMap((outcome) => outcome.lost)
  const answered = outcomes.some((outcome) => outcome.kept > 0 || outcome.failed > 0)
  const rests = waiting.length > 0 || (lost.length > 0 && !answered)
  const { waitsFor = '', stands = false } = outcomes.find((outcome) => outcome.waitsFor) ?? {}
  const failed =
    outcomes.reduce((sum, outcome) => sum + outcome.failed + outcome.unfit, 0) +
    lost.filter((id) => aside[id] === undefined).length
  const refusal = outcomes.findLast((outcome) => outcome.refusal)?.refusal ?? ''
  const over = waiting.length === 0 && rest.length === 0 && !turn.more
  const done = over && Object.keys(aside).length === 0
  const settled = await store.amend(DASHBOARD_COLLECTIONS.BROADCASTS, workspaceId, held.id, {
    at: now,
    when: { dueAt: held.dueAt },
    add: {
      recipients: outcomes.reduce((sum, outcome) => sum + outcome.reached, 0),
      failed,
    },
    set: {
      going: [...waiting, ...rest],
      aside,
      ...(rests ? { dueAt: stands ? now + DASHBOARD_BROADCAST_STANDING_LOOK_MS : now } : {}),
      ...(waitsFor ? serviceWaitNoted(broadcast, waitsFor) : {}),
      ...(failed > 0 && refusal ? { failedDetail: refusal } : {}),
      ...(done ? { status: DASHBOARD_BROADCAST_STATUSES.SENT, sentAt: now, dueAt: null } : {}),
    },
  })
  return {
    broadcast: settled,
    more: settled !== null && !done && !rests,
    cut: later.length > 0,
  }
}

const broadcastAdvanced = async (
  store: DashboardStore,
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
  share: DashboardBroadcastShare,
  rounds: number,
  until: number,
): Promise<DashboardBroadcastRow | null> => {
  let round: DashboardBroadcastRound = { broadcast, more: true }
  try {
    let turn = 0
    while (turn < rounds && round.more && round.broadcast) {
      if (round.broadcast !== broadcast && ports.now() >= until) break
      round = await advanceBroadcast(store, ports, round.broadcast, share)
      if (!round.cut) turn += 1
    }
    if (round.more && round.broadcast) {
      const now = ports.now()
      round = await rested(store, round.broadcast, now, { dueAt: now })
    }
  } catch (cause) {
    log.error('broadcast_failed', {
      workspaceId: broadcast.workspaceId,
      broadcastId: broadcast.id,
      cause,
    })
  }
  return round.broadcast
}

export const startBroadcast = (
  store: DashboardStore,
  ports: DashboardPorts,
  broadcast: DashboardBroadcastRow,
): Promise<DashboardBroadcastRow | null> =>
  broadcastAdvanced(
    store,
    ports,
    broadcast,
    { lanes: 1, characters: DASHBOARD_BROADCAST_CHARS_AT_ONCE },
    1,
    ports.now() + DASHBOARD_BROADCAST_ROUNDS_MS,
  )

export const advanceDueBroadcasts = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const started = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.BROADCASTS,
    started,
    started + DASHBOARD_BROADCAST_LEASE_MS,
    DASHBOARD_BROADCAST_LANES,
  )
  if (due.length === 0) return 0
  const share: DashboardBroadcastShare = {
    lanes: Math.floor(DASHBOARD_BROADCAST_LANES / due.length),
    characters: Math.floor(DASHBOARD_BROADCAST_CHARS_AT_ONCE / due.length),
  }
  const until = started + DASHBOARD_BROADCAST_ROUNDS_MS
  if (ports.room) {
    for (const [place, broadcast] of due.entries()) {
      const now = ports.now()
      const turn = now + Math.max(0, until - now) / (due.length - place)
      await broadcastAdvanced(store, ports, broadcast, share, DASHBOARD_BROADCAST_ROOM_ROUNDS, turn)
    }
    return due.length
  }
  const rounds = Math.floor(DASHBOARD_BROADCAST_ROUNDS_PER_TICK / due.length)
  await Promise.all(
    due.map((broadcast) => broadcastAdvanced(store, ports, broadcast, share, rounds, until)),
  )
  return due.length
}
