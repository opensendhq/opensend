import {
  DASHBOARD_REFERENCES_HEADER,
  DASHBOARD_REPLY_HEADER,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_SENDER_CHECKS } from '#api/constants/dashboard-inbound'
import {
  DASHBOARD_HEADER_BLOCK_MAX,
  DASHBOARD_INBOX_ADDRESS_FIELD,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FLAGS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_ID_FIELD,
  DASHBOARD_INBOX_JOINED_STATUSES,
  DASHBOARD_INBOX_JOINING,
  DASHBOARD_INBOX_LANES,
  DASHBOARD_INBOX_LEASE_MS,
  DASHBOARD_INBOX_RETRY_MS,
  DASHBOARD_INBOX_SOURCES,
  DASHBOARD_INBOX_STEPS,
  DASHBOARD_EMAIL_MESSAGE_FIELD,
  DASHBOARD_THREAD_ID_FIELD,
  DASHBOARD_THREAD_JOIN_TRIES,
  DASHBOARD_THREAD_TOPIC_FIELD,
  DASHBOARD_THREAD_TOPIC_TRIES,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { inboundFileMetaOf, inboundFilesOf, openedLink } from '#api/lib/dashboard/inbound-files'
import { joinedTold } from '#api/lib/dashboard/inbox-events'
import { inboxEmptied, threadLessened } from '#api/lib/dashboard/inbox-remove'
import {
  findOf,
  inboxAt,
  inboxFlagOf,
  peopleJoined,
  peopleOfEmail,
  placedThread,
  threadAt,
  threadIdFrom,
} from '#api/lib/dashboard/inbox-rows'
import { inLanes } from '#api/lib/dashboard/lanes'
import {
  bareAddressOf,
  blockedEntryOf,
  isAddressOf,
  senderNamed,
} from '#api/lib/dashboard/mail-address'
import { mailHeadersOf, personNameOf } from '#api/lib/dashboard/mail-headers'
import {
  excerptOf,
  isReplySubject,
  messageIdsIn,
  oneLine,
  snippetOf,
  threadIdIn,
  topicOf,
} from '#api/lib/dashboard/mail-text'
import { retried } from '#api/lib/dashboard/retried'
import { tellerFrom } from '#api/lib/dashboard/teller'
import type {
  DashboardEmailRow,
  DashboardInboundRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardInboundFile } from '#api/types/interfaces/dashboard-inbound'
import type {
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardInboxJoined,
  DashboardInboxJoining,
  DashboardInboxPeople,
  DashboardInboxRawLink,
  DashboardInboxRow,
  DashboardInboxThreadRow,
  DashboardMailHeaders,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import type { DashboardSenderCheck } from '#api/types/types/dashboard-inbound'

const isArrival = (link: DashboardInboxEmailRow): boolean =>
  link.direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND

const peopleOfRow = ({ from, to, cc, bcc }: DashboardInboxPeople): DashboardInboxPeople => ({
  from,
  to,
  cc,
  bcc,
})

export const agentWorks = ({ agent }: Pick<DashboardInboxRow, 'agent'>): boolean =>
  Boolean(agent.instructions) && agent.actions.length > 0

const isVouched = (link: DashboardInboxEmailRow): boolean =>
  !isArrival(link) || link.senderCheck === DASHBOARD_SENDER_CHECKS.VERIFIED

const threadFrom = (
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
  now: number,
): DashboardInboxThreadRow => {
  const arrived = isArrival(link)
  const { INBOX, SENT, SPAM } = DASHBOARD_INBOX_FOLDERS
  const row: DashboardInboxThreadRow = {
    id: link.threadId,
    workspaceId: link.workspaceId,
    createdAt: link.createdAt,
    updatedAt: now,
    startedAt: link.createdAt,
    inboxId: inbox.id,
    ...peopleOfRow(link),
    subject: link.subject,
    topic: topicOf(inbox.id, link.subject),
    folder: arrived ? (link.spam ? SPAM : INBOX) : SENT,
    shelf: '',
    waiting: null,
    sentIn: null,
    read: inboxFlagOf(!arrived),
    readUpTo: 0,
    unreadUpTo: 0,
    joinedUpTo: link.joinedAt,
    labelIds: [],
    assigneeId: '',
    emails: 1,
    filed: link.filed,
    snippet: link.snippet,
    people: peopleJoined([], peopleOfEmail(link), inbox.address),
    lastEmailId: link.id,
    lastArrivedAt: arrived ? link.joinedAt : null,
    lastSentAt: arrived ? null : link.joinedAt,
    drafts: 0,
    verified: isVouched(link),
    dueAt: null,
  }
  return placedThread(row, {}, now)
}

const grownThread = (
  held: DashboardInboxThreadRow,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
  latest: DashboardInboxEmailRow,
  emails: number,
  now: number,
): DashboardInboxThreadRow => {
  const { INBOX, SENT, SPAM, TRASH } = DASHBOARD_INBOX_FOLDERS
  const arrived = isArrival(link)
  const news = arrived && link.joinedAt > (held.lastArrivedAt ?? 0)
  const back = held.lastArrivedAt === null ? SENT : INBOX
  const kept = !arrived && held.folder === TRASH ? back : held.folder
  return placedThread(
    {
      ...held,
      ...peopleOfRow(latest),
      createdAt: latest.createdAt,
      updatedAt: now,
      emails,
      filed: latest.filed,
      snippet: latest.snippet,
      lastEmailId: latest.id,
      joinedUpTo: Math.max(held.joinedUpTo, link.joinedAt),
      lastArrivedAt: arrived
        ? Math.max(held.lastArrivedAt ?? 0, link.joinedAt)
        : held.lastArrivedAt,
      lastSentAt: arrived ? held.lastSentAt : Math.max(held.lastSentAt ?? 0, link.joinedAt),
      people: peopleJoined(held.people, peopleOfEmail(link), inbox.address),
      verified: held.verified && isVouched(link),
    },
    {
      folder: news && held.folder !== SPAM ? INBOX : kept,
      read: news && link.joinedAt > held.readUpTo ? DASHBOARD_INBOX_FLAGS.NO : held.read,
    },
    now,
  )
}

const threadNamed = async (
  store: DashboardStore,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
): Promise<DashboardInboxThreadRow | null> => {
  const { workspaceId } = inbox
  const { references } = link
  if (references.length === 0) return null
  const own = threadIdIn(references)
  const [named, known] = await Promise.all([
    own ? threadAt(store, workspaceId, own) : null,
    store.newest(DASHBOARD_COLLECTIONS.INBOX_EMAILS, DASHBOARD_THREAD_ID_FIELD, {
      workspaceId,
      filters: { [DASHBOARD_INBOX_ID_FIELD]: inbox.id },
      among: { [DASHBOARD_EMAIL_MESSAGE_FIELD]: references },
    }),
  ])
  if (named?.inboxId === inbox.id) return named
  const found = known.find(({ value }) => value !== '')
  return found ? threadAt(store, workspaceId, found.value) : null
}

const threadAlike = async (
  store: DashboardStore,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
): Promise<DashboardInboxThreadRow | null> => {
  const topic = topicOf(inbox.id, link.subject)
  if (!topic || !(link.references.length > 0 || isReplySubject(link.subject))) return null
  if (!isVouched(link)) return null
  const alike = await store.rows(DASHBOARD_COLLECTIONS.INBOX_THREADS, {
    workspaceId: inbox.workspaceId,
    filters: { [DASHBOARD_THREAD_TOPIC_FIELD]: topic },
    limit: DASHBOARD_THREAD_TOPIC_TRIES,
    offset: 0,
  })
  const others = new Set((isArrival(link) ? [link.from] : link.to).map(bareAddressOf))
  const shared = alike.filter(({ people }) =>
    people.some((person) => others.has(bareAddressOf(person))),
  )
  const known = shared.find(({ verified }) => verified)
  return known ?? (isArrival(link) ? null : (shared[0] ?? null))
}

const threadFor = async (
  store: DashboardStore,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
): Promise<DashboardInboxThreadRow | null> => {
  const found = (await threadNamed(store, inbox, link)) ?? (await threadAlike(store, inbox, link))
  const strays = link.spam && found?.folder !== DASHBOARD_INBOX_FOLDERS.SPAM
  return strays ? null : found
}

const joinedAtOf = (thread: DashboardInboxThreadRow | null, now: number): number =>
  Math.max(now, (thread?.readUpTo ?? 0) + 1, (thread?.unreadUpTo ?? 0) + 1)

const isNewcomer = (
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
  thread: DashboardInboxThreadRow | null,
): boolean => {
  const sender = bareAddressOf(link.from)
  return (
    thread !== null &&
    isArrival(link) &&
    !isAddressOf(inbox.address, sender) &&
    !thread.people.some((person) => bareAddressOf(person) === sender)
  )
}

const linkPlaced = async (
  { store, ports }: DashboardTeller,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
): Promise<DashboardInboxEmailRow | null> => {
  if (link.threadId) return link
  const thread = await threadFor(store, inbox, link)
  const now = ports.now()
  const placed: DashboardInboxEmailRow = {
    ...link,
    updatedAt: now,
    threadId: thread?.id ?? threadIdFrom(link.id),
    joinedAt: joinedAtOf(thread, now),
    newcomer: isNewcomer(inbox, link, thread),
  }
  return (
    (await store.replace(DASHBOARD_COLLECTIONS.INBOX_EMAILS, placed, {
      [DASHBOARD_THREAD_ID_FIELD]: '',
    })) ?? store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link.workspaceId, link.id)
  )
}

const threadGrown = async (
  { store, ports }: DashboardTeller,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
  first: boolean,
): Promise<DashboardInboxJoined | null> => {
  const { workspaceId, threadId } = link
  const now = ports.now()
  for (let tried = first ? 0 : 1; tried <= DASHBOARD_THREAD_JOIN_TRIES; tried += 1) {
    const made = threadFrom(inbox, link, now)
    const opens = tried !== 1
    if (opens && (await store.insert(DASHBOARD_COLLECTIONS.INBOX_THREADS, made))) {
      return { inbox, link, thread: made, opened: true }
    }
    const changed = await changedRow(store, DASHBOARD_COLLECTIONS.INBOX_THREADS, {
      read: () => threadAt(store, workspaceId, threadId),
      held: ({ shelf }) => ({ shelf }),
      change: async (held) => {
        const { rows, total } = await store.list(DASHBOARD_COLLECTIONS.INBOX_EMAILS, {
          workspaceId,
          filters: { [DASHBOARD_THREAD_ID_FIELD]: threadId },
          limit: 1,
          offset: 0,
        })
        return grownThread(held, inbox, link, rows[0] ?? link, Math.max(1, total), now)
      },
    })
    if (changed) {
      const { after } = changed
      const opened = after.emails === 1 || after.id === threadIdFrom(link.id)
      return { inbox, link, thread: after, opened }
    }
  }
  return null
}

const joinStands = async (
  { store, ports }: DashboardTeller,
  { inbox, link }: DashboardInboxJoined,
): Promise<boolean> => {
  const { INBOXES, INBOX_EMAILS } = DASHBOARD_COLLECTIONS
  const { workspaceId, id, lastReceivedAt } = inbox
  const [housed, held] = await retried(ports, () =>
    Promise.all([
      isArrival(link) && !link.spam
        ? store.adjust(INBOXES, workspaceId, id, {
            at: ports.now(),
            set: { lastReceivedAt: Math.max(lastReceivedAt ?? 0, link.createdAt) },
          })
        : store.get(INBOXES, workspaceId, id),
      store.get(INBOX_EMAILS, workspaceId, link.id),
    ]),
  )
  if (housed && held) return true
  await retried(ports, () =>
    housed ? threadLessened(store, ports, link) : inboxEmptied(store, ports, inbox),
  )
  return false
}

const linkSettled = async (
  { store, ports }: DashboardTeller,
  { inbox, thread, link }: DashboardInboxJoined,
): Promise<void> => {
  const works =
    isArrival(link) && thread.folder !== DASHBOARD_INBOX_FOLDERS.SPAM && agentWorks(inbox)
  await retried(ports, () => {
    const now = ports.now()
    return store.adjust(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link.workspaceId, link.id, {
      at: now,
      set: {
        step: works ? DASHBOARD_INBOX_STEPS.AGENT : null,
        dueAt: works ? now : null,
        attempts: 0,
        headersAt: null,
        headersUntil: null,
      },
    })
  })
}

export const emailJoined = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
): Promise<DashboardInboxJoined | null> => {
  const { store, ports, defer } = teller
  const placed = await retried(ports, () => linkPlaced(teller, inbox, link))
  if (!placed) return null
  const first = !link.threadId && placed.threadId === threadIdFrom(link.id)
  const joined = await retried(ports, () => threadGrown(teller, inbox, placed, first))
  if (!joined || !(await joinStands(teller, joined))) return null
  await afterwards(defer, 'join_told', async () => {
    await joinedTold(tellerFrom(store, ports), joined)
    await linkSettled(teller, joined)
  })
  return joined
}

const bodySizeOf = ({ text, html }: Pick<DashboardEmailRow, 'text' | 'html'>): number =>
  (text?.length ?? 0) + (html?.length ?? 0)

const arrivedFile = (file: DashboardInboundFile): DashboardInboxFile => {
  const { id, filename, mimeType, size, contentId } = inboundFileMetaOf(file)
  return { id, filename, contentType: mimeType || null, size, contentId, key: null }
}

const senderOf = ({ from, fromName }: DashboardInboundRow): string =>
  senderNamed(from, personNameOf(fromName ?? ''))

const checkOf = (
  inbox: DashboardInboxRow,
  { from, senderCheck }: DashboardInboundRow,
): DashboardSenderCheck | null =>
  senderCheck ?? (isAddressOf(inbox.address, from) ? DASHBOARD_SENDER_CHECKS.UNKNOWN : null)

const arrivalOf = (
  inbox: DashboardInboxRow,
  row: DashboardInboundRow,
  raw: DashboardInboxRawLink | null,
  now: number,
): DashboardInboxEmailRow => {
  const people: DashboardInboxPeople = {
    from: senderOf(row),
    to: [row.to],
    cc: [],
    bcc: [],
  }
  const files = inboundFilesOf(row).map(arrivedFile)
  return {
    id: row.id,
    workspaceId: row.workspaceId,
    createdAt: row.createdAt,
    updatedAt: now,
    ...people,
    inboxId: inbox.id,
    threadId: '',
    direction: DASHBOARD_INBOX_DIRECTIONS.INBOUND,
    joinedAt: now,
    messageId: messageIdsIn(row.messageId)[0] ?? null,
    references: [],
    replyTo: [],
    subject: oneLine(row.subject),
    snippet: snippetOf(row.text, row.html),
    excerpt: excerptOf(row.text, row.html),
    bodySize: bodySizeOf(row),
    find: findOf(people),
    files,
    fileNames: files.map((file) => file.filename),
    filed: inboxFlagOf(files.length > 0),
    mode: DASHBOARD_MODES.LIVE,
    spam: row.spam || blockedEntryOf(inbox.blocked, row.from) !== null,
    senderCheck: checkOf(inbox, row),
    newcomer: false,
    automatic: false,
    draftId: null,
    source: DASHBOARD_INBOX_SOURCES.SYSTEM,
    author: null,
    step: DASHBOARD_INBOX_STEPS.JOIN,
    attempts: 0,
    headersAt: raw?.link ?? null,
    headersUntil: raw?.expiresAt ?? null,
    dueAt: now + DASHBOARD_INBOX_LEASE_MS,
  }
}

const withHeaders = (
  link: DashboardInboxEmailRow,
  inbox: DashboardInboxRow,
  headers: DashboardMailHeaders,
): DashboardInboxEmailRow => {
  const { receivingAddress } = inbox
  const others = (named: string[]): string[] =>
    receivingAddress ? named.filter((person) => !isAddressOf(receivingAddress, person)) : named
  const to = others(headers.to)
  const people: DashboardInboxPeople = {
    from: link.from,
    to: to.length > 0 ? to : link.to,
    cc: others(headers.cc),
    bcc: [],
  }
  return {
    ...link,
    ...people,
    replyTo: headers.replyTo,
    references: headers.references,
    automatic: headers.automatic,
    find: findOf({ ...people, to: [...new Set([...people.to, inbox.address])] }),
  }
}

export const linkHeaders = async (
  ports: DashboardPorts,
  link: DashboardInboxEmailRow,
  timeoutMs: number,
): Promise<DashboardMailHeaders | null> => {
  if (!link.headersAt || (link.headersUntil ?? 0) <= ports.now()) return null
  const address = await openedLink(ports, link.headersAt)
  const got = address ? await ports.downloadFile(address, timeoutMs) : null
  return got?.ok ? mailHeadersOf(got.body, DASHBOARD_HEADER_BLOCK_MAX) : null
}

export const arrivalTried = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
  timeoutMs: number,
): Promise<DashboardInboxJoined | null> => {
  const { store, ports } = teller
  const headers = link.threadId ? null : await linkHeaders(ports, link, timeoutMs)
  const wait = DASHBOARD_INBOX_RETRY_MS[link.attempts]
  const again =
    headers === null &&
    !link.threadId &&
    link.headersAt !== null &&
    wait !== undefined &&
    (link.headersUntil ?? 0) > ports.now() + wait
  if (!again) return emailJoined(teller, inbox, headers ? withHeaders(link, inbox, headers) : link)
  const now = ports.now()
  await store.adjust(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link.workspaceId, link.id, {
    at: now,
    set: { attempts: link.attempts + 1, dueAt: now + wait },
  })
  return null
}

export const arrivalKept = async (
  { store, ports }: DashboardTeller,
  inbox: DashboardInboxRow,
  row: DashboardInboundRow,
  raw: DashboardInboxRawLink | null,
  headers: DashboardMailHeaders | null,
): Promise<DashboardInboxEmailRow | null> => {
  const bare = arrivalOf(inbox, row, headers ? null : raw, ports.now())
  const link = headers ? withHeaders(bare, inbox, headers) : bare
  const added = await retried(ports, () => store.insert(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link))
  return added ? link : null
}

const headerIn = (headers: Record<string, string>, name: string): string =>
  Object.entries(headers).find(([key]) => key.toLowerCase() === name.toLowerCase())?.[1] ?? ''

const sentFile = (
  emailId: string,
  file: DashboardEmailRow['attachments'][number],
  index: number,
): DashboardInboxFile => ({
  id: [DASHBOARD_ID_PREFIXES.FILE, emailId.slice(emailId.indexOf('_') + 1), index].join('_'),
  filename: file.filename,
  contentType: file.contentType,
  size: file.size,
  contentId: file.contentId ?? null,
  key: null,
})

const messageIdOfSent = (ports: DashboardPorts, providerId: string | null): string | null => {
  if (!providerId) return null
  return messageIdsIn(providerId)[0] ?? ports.messageIdOf?.(providerId) ?? null
}

const departureOf = (
  ports: DashboardPorts,
  inbox: DashboardInboxRow,
  email: DashboardEmailRow,
  joining: DashboardInboxJoining,
  thread: DashboardInboxThreadRow | null,
): DashboardInboxEmailRow => {
  const now = ports.now()
  const people = peopleOfRow(email)
  const files =
    joining.files.length > 0
      ? joining.files
      : email.attachments.map((file, index) => sentFile(email.id, file, index))
  return {
    id: email.id,
    workspaceId: email.workspaceId,
    createdAt: email.scheduledAt === null ? email.createdAt : Math.max(now, email.createdAt),
    updatedAt: now,
    ...people,
    inboxId: inbox.id,
    threadId: joining.threadId ?? '',
    direction: DASHBOARD_INBOX_DIRECTIONS.OUTBOUND,
    joinedAt: joinedAtOf(thread, now),
    messageId: messageIdOfSent(ports, email.providerId),
    references: messageIdsIn(
      `${headerIn(email.headers, DASHBOARD_REFERENCES_HEADER)} ${headerIn(email.headers, DASHBOARD_REPLY_HEADER)}`,
    ),
    replyTo: email.replyTo ? [email.replyTo] : [],
    subject: email.subject,
    snippet: snippetOf(email.text, email.html),
    excerpt: excerptOf(email.text, email.html),
    bodySize: bodySizeOf(email),
    find: findOf(people),
    files,
    fileNames: files.map((file) => file.filename),
    filed: inboxFlagOf(files.length > 0),
    mode: email.mode,
    spam: false,
    senderCheck: null,
    newcomer: false,
    automatic: false,
    draftId: null,
    source: joining.source,
    author: joining.author,
    step: DASHBOARD_INBOX_STEPS.JOIN,
    attempts: 0,
    headersAt: null,
    headersUntil: null,
    dueAt: now + DASHBOARD_INBOX_LEASE_MS,
  }
}

export const departureShown = (
  ports: DashboardPorts,
  inbox: DashboardInboxRow,
  email: DashboardEmailRow,
  joining: DashboardInboxJoining,
): DashboardInboxJoined => {
  const link = departureOf(ports, inbox, email, joining, null)
  return { inbox, link, thread: threadFrom(inbox, link, link.updatedAt), opened: false }
}

const joinsInbox = (email: DashboardEmailRow, { threadId }: DashboardInboxJoining): boolean =>
  threadId !== null ||
  (email.mode !== DASHBOARD_MODES.TEST &&
    !email.broadcastId &&
    DASHBOARD_INBOX_JOINED_STATUSES.includes(email.status))

const reachesOthers = (email: DashboardEmailRow, address: string): boolean =>
  [...email.to, ...email.cc, ...email.bcc].some((person) => !isAddressOf(address, person))

const departureKept = async (
  { store, ports }: DashboardTeller,
  inbox: DashboardInboxRow,
  email: DashboardEmailRow,
  joining: DashboardInboxJoining,
): Promise<DashboardInboxEmailRow | null> => {
  const { threadId } = joining
  const thread = threadId ? await threadAt(store, inbox.workspaceId, threadId) : null
  const link = departureOf(ports, inbox, email, joining, thread)
  return (await store.insert(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link))
    ? link
    : store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link.workspaceId, link.id)
}

const departed = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  email: DashboardEmailRow,
  joining: DashboardInboxJoining,
): Promise<DashboardInboxJoined | null> => {
  if (!joining.threadId && !reachesOthers(email, inbox.address)) return null
  const link = await retried(teller.ports, () => departureKept(teller, inbox, email, joining))
  return link ? emailJoined(teller, inbox, link) : null
}

export const sentJoined = async (
  teller: DashboardTeller,
  email: DashboardEmailRow,
  joining: DashboardInboxJoining = DASHBOARD_INBOX_JOINING,
): Promise<DashboardInboxJoined | null> => {
  if (!joinsInbox(email, joining)) return null
  const inbox = await retried(teller.ports, () =>
    inboxAt(teller.store, email.workspaceId, bareAddressOf(email.from)),
  )
  return inbox ? departed(teller, inbox, email, joining) : null
}

export const sentJoinedMany = async (
  teller: DashboardTeller,
  workspaceId: string,
  emails: DashboardEmailRow[],
  joining: DashboardInboxJoining = DASHBOARD_INBOX_JOINING,
): Promise<void> => {
  const going = emails.filter((email) => joinsInbox(email, joining))
  if (going.length === 0) return
  const addresses = [...new Set(going.map((email) => bareAddressOf(email.from)))]
  const inboxes = await retried(teller.ports, () =>
    teller.store.rows(DASHBOARD_COLLECTIONS.INBOXES, {
      workspaceId,
      among: { [DASHBOARD_INBOX_ADDRESS_FIELD]: addresses },
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    }),
  )
  const byAddress = new Map(inboxes.map((inbox) => [inbox.address, inbox]))
  if (byAddress.size === 0) return
  await inLanes(going, DASHBOARD_INBOX_LANES, async (email) => {
    const inbox = byAddress.get(bareAddressOf(email.from))
    return inbox ? departed(teller, inbox, email, joining) : null
  })
}
