import {
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_MOVES,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { threadMovedTold } from '#api/lib/dashboard/inbox-events'
import { markedThread, placedThread, threadAt } from '#api/lib/dashboard/inbox-rows'
import type {
  DashboardInboxAuthor,
  DashboardInboxRow,
  DashboardInboxThreadRow,
  DashboardThreadChange,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import type { DashboardInboxFolder, DashboardInboxMove } from '#api/types/types/dashboard-inboxes'

const folderFor = (
  thread: DashboardInboxThreadRow,
  folder: DashboardInboxMove,
): DashboardInboxFolder =>
  folder === DASHBOARD_INBOX_MOVES.INBOX && thread.lastArrivedAt === null
    ? DASHBOARD_INBOX_FOLDERS.SENT
    : folder

const labelsAfter = (
  inbox: DashboardInboxRow,
  thread: DashboardInboxThreadRow,
  { labelIds, addLabelIds = [], removeLabelIds = [] }: DashboardThreadChange,
): string[] => {
  const known = new Set(inbox.labels.map(({ id }) => id))
  const wanted = new Set([...(labelIds ?? thread.labelIds), ...addLabelIds])
  for (const id of removeLabelIds) wanted.delete(id)
  return [...wanted].filter((id) => known.has(id))
}

const threadAfter = (
  inbox: DashboardInboxRow,
  thread: DashboardInboxThreadRow,
  change: DashboardThreadChange,
  now: number,
): DashboardInboxThreadRow => {
  const marked = change.read === undefined ? thread : markedThread(thread, change.read, now)
  const placed = change.folder
    ? placedThread(marked, { folder: folderFor(thread, change.folder) }, now)
    : marked
  return {
    ...placed,
    updatedAt: now,
    labelIds: labelsAfter(inbox, thread, change),
    assigneeId: change.assigneeId ?? thread.assigneeId,
  }
}

export const threadChanged = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  known: DashboardInboxThreadRow,
  change: DashboardThreadChange,
  by: DashboardInboxAuthor,
): Promise<DashboardInboxThreadRow | null> => {
  const { store, ports } = teller
  const changed = await changedRow(store, DASHBOARD_COLLECTIONS.INBOX_THREADS, {
    known,
    read: () => threadAt(store, known.workspaceId, known.id),
    held: ({ shelf }) => ({ shelf }),
    change: (thread) => threadAfter(inbox, thread, change, ports.now()),
  })
  if (!changed) return null
  await threadMovedTold(teller, inbox, changed.before, changed.after, by)
  return changed.after
}
