import {
  DASHBOARD_INBOX_ADDRESS_FIELD,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FLAGS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_JOIN,
  DASHBOARD_INBOX_JOINING,
  DASHBOARD_INBOX_SOURCES,
  DASHBOARD_INBOX_WIDE_FOLDERS,
  DASHBOARD_THREAD_ID_FIELD,
  DASHBOARD_THREAD_PEOPLE_MAX,
  DASHBOARD_TRASH_MS,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
} from '#api/constants/dashboard-sets'
import { bareAddressOf, isAddressOf } from '#api/lib/dashboard/mail-address'
import type { DashboardContext, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxAuthor,
  DashboardInboxEmailRow,
  DashboardInboxFind,
  DashboardInboxJoining,
  DashboardInboxPeople,
  DashboardInboxPlace,
  DashboardInboxRow,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardInboxFlag, DashboardInboxFolder } from '#api/types/types/dashboard-inboxes'

export const inboxAt = async (
  store: DashboardStore,
  workspaceId: string,
  address: string,
): Promise<DashboardInboxRow | null> => {
  const [row] = await store.rows(DASHBOARD_COLLECTIONS.INBOXES, {
    workspaceId,
    filters: { [DASHBOARD_INBOX_ADDRESS_FIELD]: address },
    limit: 1,
    offset: 0,
    oldestFirst: true,
  })
  return row ?? null
}

export const threadAt = async (
  store: DashboardStore,
  workspaceId: string,
  id: string,
): Promise<DashboardInboxThreadRow | null> => {
  const thread = await store.get(DASHBOARD_COLLECTIONS.INBOX_THREADS, workspaceId, id)
  return thread?.shelf ? thread : null
}

export const threadIdOfEmail = async (
  { store, actor }: Pick<DashboardContext, 'store' | 'actor'>,
  id: string,
): Promise<string | null> => {
  const link = await store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, actor.workspaceId, id)
  return link?.threadId || null
}

export const inboxFlagOf = (on: boolean): DashboardInboxFlag =>
  on ? DASHBOARD_INBOX_FLAGS.YES : DASHBOARD_INBOX_FLAGS.NO

export const inboxShelfOf = (inboxId: string, folder: DashboardInboxFolder): string =>
  `${inboxId}${DASHBOARD_INBOX_JOIN}${folder}`

export const threadIdFrom = (id: string): string =>
  `${DASHBOARD_ID_PREFIXES.THREAD}${id.slice(id.indexOf('_'))}`

export const placedThread = (
  thread: DashboardInboxThreadRow,
  { folder = thread.folder, read = thread.read }: DashboardInboxPlace,
  now: number,
): DashboardInboxThreadRow => {
  const trashed = folder === DASHBOARD_INBOX_FOLDERS.TRASH
  const waits = folder === DASHBOARD_INBOX_FOLDERS.INBOX && read === DASHBOARD_INBOX_FLAGS.NO
  const sent = thread.lastSentAt !== null && DASHBOARD_INBOX_WIDE_FOLDERS.includes(folder)
  return {
    ...thread,
    folder,
    read,
    shelf: inboxShelfOf(thread.inboxId, folder),
    waiting: waits ? thread.inboxId : null,
    sentIn: sent ? thread.inboxId : null,
    dueAt: trashed ? (thread.dueAt ?? now + DASHBOARD_TRASH_MS) : null,
  }
}

export const markedThread = (
  thread: DashboardInboxThreadRow,
  read: boolean,
  now: number,
): DashboardInboxThreadRow => {
  const { joinedUpTo, readUpTo } = thread
  return placedThread(
    {
      ...thread,
      readUpTo: read ? joinedUpTo : readUpTo,
      unreadUpTo: read ? 0 : Math.max(now, joinedUpTo),
    },
    { read: inboxFlagOf(read) },
    now,
  )
}

export const emailRead = (
  thread: DashboardInboxThreadRow,
  email: DashboardInboxEmailRow,
): boolean =>
  email.joinedAt > thread.unreadUpTo &&
  (email.direction === DASHBOARD_INBOX_DIRECTIONS.OUTBOUND || email.joinedAt <= thread.readUpTo)

export const peopleJoined = (
  known: readonly string[],
  added: readonly string[],
  own: string,
): string[] => {
  const people = new Map<string, string>()
  for (const person of [...known, ...added]) {
    const address = bareAddressOf(person)
    if (!address || isAddressOf(own, address)) continue
    const held = people.get(address)
    if (!held || (held === address && person !== address)) people.set(address, person)
  }
  return [...people.values()].slice(0, DASHBOARD_THREAD_PEOPLE_MAX)
}

export const peopleOfEmail = ({ from, to, cc, bcc }: DashboardInboxPeople): string[] => [
  from,
  ...to,
  ...cc,
  ...bcc,
]

export const findOf = ({ from, to, cc, bcc }: DashboardInboxPeople): DashboardInboxFind => ({
  from: from.toLowerCase(),
  to: to.join('\n').toLowerCase(),
  cc: cc.join('\n').toLowerCase(),
  bcc: bcc.join('\n').toLowerCase(),
})

export const threadEmails = (
  store: DashboardStore,
  workspaceId: string,
  threadId: string,
): Promise<DashboardInboxEmailRow[]> =>
  store.rows(DASHBOARD_COLLECTIONS.INBOX_EMAILS, {
    workspaceId,
    filters: { [DASHBOARD_THREAD_ID_FIELD]: threadId },
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })

export const joiningBy = (context: DashboardContext): DashboardInboxJoining => {
  const { source, author } = authorOf(context)
  return { ...DASHBOARD_INBOX_JOINING, source, author }
}

export const authorOf = ({ actor }: DashboardContext): DashboardInboxAuthor => {
  const person = actor.kind !== DASHBOARD_ACTOR_KINDS.KEY
  return {
    source: person ? DASHBOARD_INBOX_SOURCES.DASHBOARD : DASHBOARD_INBOX_SOURCES.API,
    author: actor.name || actor.email || null,
    userId: actor.userId,
    email: person ? actor.email : null,
  }
}
