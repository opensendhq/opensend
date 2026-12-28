import {
  DASHBOARD_DRAFT_STATES,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FLAGS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_ID_FIELD,
  DASHBOARD_INBOX_LEASE_MS,
  DASHBOARD_INBOX_NO_SHELF,
  DASHBOARD_THREAD_ID_FIELD,
  DASHBOARD_THREAD_SHELF_FIELD,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { draftEnded, draftStuck, isUnsent } from '#api/lib/dashboard/draft-rows'
import { filesFreed, inboxFilesRemoved } from '#api/lib/dashboard/inbox-files'
import {
  emailRead,
  peopleJoined,
  peopleOfEmail,
  placedThread,
  threadAt,
  threadEmails,
} from '#api/lib/dashboard/inbox-rows'
import { retried } from '#api/lib/dashboard/retried'
import type {
  DashboardPorts,
  DashboardRowName,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxDraftRow,
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardInboxRow,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardFieldValue } from '#api/types/types/dashboard'

const inboxOf = ({ workspaceId, inboxId: id }: DashboardInboxThreadRow): DashboardRowName => ({
  id,
  workspaceId,
})

const draftErased = async (
  store: DashboardStore,
  ports: DashboardPorts,
  inbox: DashboardRowName,
  draft: DashboardInboxDraftRow,
): Promise<DashboardInboxDraftRow | null> => {
  const ended = await draftEnded({ store, ports }, draft)
  if (!isUnsent(ended)) return ended
  const over = ended.state === DASHBOARD_DRAFT_STATES.OPEN || draftStuck(ended, ports.now())
  if (over) await filesFreed(store, ports, inbox, ended.files)
  return null
}

const sentFilesUnnamed = async (
  store: DashboardStore,
  workspaceId: string,
  drafts: readonly (DashboardInboxDraftRow | null)[],
): Promise<DashboardInboxFile[]> => {
  const sent = drafts.flatMap((draft) => (draft && draft.files.length > 0 ? [draft] : []))
  if (sent.length === 0) return []
  const emails = await store.getMany(
    DASHBOARD_COLLECTIONS.INBOX_EMAILS,
    workspaceId,
    sent.flatMap(({ sentId }) => (sentId ? [sentId] : [])),
  )
  const named = new Set(emails.flatMap(({ files }) => files.map(({ key }) => key)))
  return sent.flatMap(({ files }) => files).filter(({ key }) => !named.has(key))
}

const threadDraftsGone = async (
  store: DashboardStore,
  ports: DashboardPorts,
  thread: DashboardInboxThreadRow,
): Promise<void> => {
  const { workspaceId, id } = thread
  const match = { workspaceId, filters: { [DASHBOARD_THREAD_ID_FIELD]: id } }
  const drafts = await store.rows(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, {
    ...match,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const inbox = inboxOf(thread)
  const sent = await Promise.all(drafts.map((draft) => draftErased(store, ports, inbox, draft)))
  await filesFreed(store, ports, inbox, await sentFilesUnnamed(store, workspaceId, sent))
  await store.removeWhere(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, match)
}

export const threadErased = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { workspaceId, id }: DashboardInboxThreadRow,
  when: Record<string, DashboardFieldValue>,
): Promise<boolean> => {
  const now = ports.now()
  const held = await store.amend(DASHBOARD_COLLECTIONS.INBOX_THREADS, workspaceId, id, {
    at: now,
    when,
    set: {
      folder: DASHBOARD_INBOX_FOLDERS.TRASH,
      shelf: DASHBOARD_INBOX_NO_SHELF,
      topic: DASHBOARD_INBOX_NO_SHELF,
      waiting: null,
      sentIn: null,
      dueAt: now + DASHBOARD_INBOX_LEASE_MS,
    },
  })
  if (!held) return false
  const links = (await threadEmails(store, workspaceId, id)).filter(
    ({ joinedAt }) => joinedAt <= held.joinedUpTo,
  )
  await Promise.all([
    filesFreed(
      store,
      ports,
      inboxOf(held),
      links.flatMap((link) => link.files),
    ),
    threadDraftsGone(store, ports, held),
    store.removeWhere(DASHBOARD_COLLECTIONS.INBOX_NOTES, {
      workspaceId,
      filters: { [DASHBOARD_THREAD_ID_FIELD]: id },
    }),
  ])
  await store.removeMany(
    DASHBOARD_COLLECTIONS.INBOX_EMAILS,
    workspaceId,
    links.map((link) => link.id),
  )
  const removed = await store.removeWhere(DASHBOARD_COLLECTIONS.INBOX_THREADS, {
    workspaceId,
    filters: { [DASHBOARD_THREAD_SHELF_FIELD]: DASHBOARD_INBOX_NO_SHELF, id },
  })
  return removed > 0
}

export const inboxEmptied = async (
  store: DashboardStore,
  ports: DashboardPorts,
  inbox: DashboardRowName,
): Promise<void> => {
  const { INBOX_DRAFTS, INBOX_EMAILS, INBOX_NOTES, INBOX_THREADS } = DASHBOARD_COLLECTIONS
  const match = {
    workspaceId: inbox.workspaceId,
    filters: { [DASHBOARD_INBOX_ID_FIELD]: inbox.id },
  }
  await Promise.all([
    inboxFilesRemoved(store, ports, inbox),
    store.removeWhere(INBOX_THREADS, match),
    store.removeWhere(INBOX_DRAFTS, match),
    store.removeWhere(INBOX_NOTES, match),
  ])
  await store.removeWhere(INBOX_EMAILS, match)
}

const inboxTaken = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { id, workspaceId }: DashboardRowName,
): Promise<boolean> => {
  const remove = (): Promise<boolean> =>
    store.remove(DASHBOARD_COLLECTIONS.INBOXES, workspaceId, id)
  try {
    return await remove()
  } catch {
    await retried(ports, remove)
    return true
  }
}

export const inboxErased = async (
  store: DashboardStore,
  ports: DashboardPorts,
  inbox: DashboardInboxRow,
): Promise<boolean> => {
  await inboxEmptied(store, ports, inbox)
  const removed = await inboxTaken(store, ports, inbox)
  await retried(ports, () => inboxEmptied(store, ports, inbox))
  return removed
}

const lessened = (
  thread: DashboardInboxThreadRow,
  left: DashboardInboxEmailRow[],
  own: string,
  now: number,
): DashboardInboxThreadRow => {
  const [latest] = left
  if (!latest) return thread
  const { INBOX, SENT } = DASHBOARD_INBOX_FOLDERS
  const { INBOUND, OUTBOUND } = DASHBOARD_INBOX_DIRECTIONS
  const lastArrivedAt = left.find(({ direction }) => direction === INBOUND)?.joinedAt ?? null
  const lastSentAt = left.find(({ direction }) => direction === OUTBOUND)?.joinedAt ?? null
  return placedThread(
    {
      ...thread,
      createdAt: latest.createdAt,
      updatedAt: now,
      from: latest.from,
      to: latest.to,
      cc: latest.cc,
      bcc: latest.bcc,
      emails: left.length,
      filed: latest.filed,
      snippet: latest.snippet,
      lastEmailId: latest.id,
      lastArrivedAt,
      lastSentAt,
      people: peopleJoined([], left.toReversed().flatMap(peopleOfEmail), own),
    },
    {
      folder: thread.folder === INBOX && lastArrivedAt === null ? SENT : thread.folder,
      read: left.every((email) => emailRead(thread, email))
        ? DASHBOARD_INBOX_FLAGS.YES
        : DASHBOARD_INBOX_FLAGS.NO,
    },
    now,
  )
}

export const threadLessened = async (
  store: DashboardStore,
  ports: DashboardPorts,
  link: DashboardInboxEmailRow,
): Promise<void> => {
  const { workspaceId } = link
  const [inbox, thread] = await Promise.all([
    store.get(DASHBOARD_COLLECTIONS.INBOXES, workspaceId, link.inboxId),
    link.threadId ? threadAt(store, workspaceId, link.threadId) : null,
  ])
  if (!inbox || !thread) return
  const { joinedUpTo } = thread
  const left = await threadEmails(store, workspaceId, thread.id)
  if (left.length === 0 && (await threadErased(store, ports, thread, { joinedUpTo }))) return
  await changedRow(store, DASHBOARD_COLLECTIONS.INBOX_THREADS, {
    read: () => threadAt(store, workspaceId, thread.id),
    held: ({ shelf }) => ({ shelf }),
    change: async (held) =>
      lessened(
        held,
        await threadEmails(store, workspaceId, held.id),
        inbox.address,
        ports.now(),
      ),
  })
}

export const emailUnjoined = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  emailId: string,
): Promise<void> => {
  const { INBOX_EMAILS } = DASHBOARD_COLLECTIONS
  const link = await retried(ports, () => store.get(INBOX_EMAILS, workspaceId, emailId))
  if (!link) return
  await retried(ports, () => store.remove(INBOX_EMAILS, workspaceId, emailId))
  await retried(ports, () => threadLessened(store, ports, link))
}
