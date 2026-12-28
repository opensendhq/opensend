import {
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_EVENT_DOTS,
  DASHBOARD_INBOX_EVENT_JOIN,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { threadAt } from '#api/lib/dashboard/inbox-rows'
import {
  draftSummaryOf,
  inboxViewOf,
  threadEmailSummaryOf,
  threadLabelsOf,
  threadSummaryOf,
} from '#api/lib/dashboard/inbox-views'
import { told, toldFrom } from '#api/lib/dashboard/teller'
import type { DashboardMemberRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxAuthor,
  DashboardInboxDraftRow,
  DashboardInboxJoined,
  DashboardInboxRow,
  DashboardInboxShown,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardTeller, DashboardToldEvent } from '#api/types/interfaces/dashboard-teller'
import type { DashboardInboxSource } from '#api/types/types/dashboard-inboxes'
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

export const assigneeOf = async (
  store: DashboardStore,
  thread: DashboardInboxThreadRow,
): Promise<DashboardMemberRow | null> =>
  thread.assigneeId
    ? store.get(DASHBOARD_COLLECTIONS.MEMBERS, thread.workspaceId, thread.assigneeId)
    : null

const eventIdOf = (type: DashboardWebhookEvent, id: string): string =>
  [
    DASHBOARD_ID_PREFIXES.EVENT,
    id,
    type.replace(DASHBOARD_INBOX_EVENT_DOTS, DASHBOARD_INBOX_EVENT_JOIN),
  ].join(DASHBOARD_INBOX_EVENT_JOIN)

const threadData = async (
  store: DashboardStore,
  inbox: DashboardInboxRow,
  thread: DashboardInboxThreadRow,
  source: DashboardInboxSource,
): Promise<Record<string, unknown>> => ({
  source,
  inboxId: inbox.id,
  threadId: thread.id,
  thread: threadSummaryOf(thread, inbox.labels, await assigneeOf(store, thread)),
})

export const inboxTold = async (
  teller: DashboardTeller,
  type: DashboardWebhookEvent,
  inbox: DashboardInboxRow,
  source: DashboardInboxSource,
  shown?: DashboardInboxShown,
): Promise<void> =>
  told(teller, inbox.workspaceId, [
    {
      type,
      data: {
        source,
        inboxId: inbox.id,
        ...(shown ? { inbox: inboxViewOf(inbox, shown) } : {}),
      },
    },
  ])

export const joinedTold = (
  teller: DashboardTeller,
  { inbox, thread, link, opened }: DashboardInboxJoined,
): Promise<void> =>
  toldFrom(teller, link.workspaceId, async () => {
    const type =
      link.direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND
        ? DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED
        : DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_SENT
    const data = {
      ...(await threadData(teller.store, inbox, thread, link.source)),
      emailId: link.id,
      email: threadEmailSummaryOf(link, thread),
    }
    const types = opened ? [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_CREATED, type] : [type]
    return types.map((each) => ({ type: each, id: eventIdOf(each, link.id), data }))
  })

export const threadMovedTold = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  before: DashboardInboxThreadRow,
  after: DashboardInboxThreadRow,
  by: DashboardInboxAuthor,
): Promise<void> => {
  const { store } = teller
  const moved = before.folder !== after.folder
  const added = threadLabelsOf(
    after.labelIds.filter((id) => !before.labelIds.includes(id)),
    inbox.labels,
  )
  const removed = threadLabelsOf(
    before.labelIds.filter((id) => !after.labelIds.includes(id)),
    inbox.labels,
  )
  const handed = before.assigneeId !== after.assigneeId
  if (!moved && !handed && added.length === 0 && removed.length === 0) return
  await toldFrom(teller, after.workspaceId, async () => {
    const [data, assignee, previous] = await Promise.all([
      threadData(store, inbox, after, by.source),
      handed ? assigneeOf(store, after) : null,
      handed ? assigneeOf(store, before) : null,
    ])
    const events: DashboardToldEvent[] = []
    if (moved) {
      events.push({
        type: DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_FOLDER_UPDATED,
        data: { from: before.folder, to: after.folder, ...data },
      })
    }
    if (added.length > 0 || removed.length > 0) {
      events.push({
        type: DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_LABELS_UPDATED,
        data: {
          added,
          removed,
          ...data,
        },
      })
    }
    if (handed && after.assigneeId) {
      events.push({
        type: DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_ASSIGNED,
        data: {
          assigneeEmail: assignee?.email ?? null,
          assignedByEmail: by.email,
          previousAssigneeEmail: previous?.email ?? null,
          ...data,
        },
      })
    } else if (handed) {
      events.push({
        type: DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_UNASSIGNED,
        data: { previousAssigneeEmail: previous?.email ?? null, ...data },
      })
    }
    return events
  })
}

const threadOfDraft = async (
  store: DashboardStore,
  { workspaceId, threadId }: DashboardInboxDraftRow,
): Promise<DashboardInboxThreadRow | null> =>
  threadId ? threadAt(store, workspaceId, threadId) : null

export const draftTold = (
  teller: DashboardTeller,
  type: DashboardWebhookEvent,
  inbox: DashboardInboxRow,
  draft: DashboardInboxDraftRow,
  thread: DashboardInboxThreadRow | null | undefined,
  source: DashboardInboxSource,
  sent?: DashboardInboxJoined | null,
): Promise<void> =>
  toldFrom(teller, draft.workspaceId, async () => {
    const deleted = type === DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_DELETED
    const known = sent?.thread ?? thread
    const held = known === undefined ? await threadOfDraft(teller.store, draft) : known
    return [
      {
        type,
        data: {
          source,
          inboxId: inbox.id,
          ...(held ? await threadData(teller.store, inbox, held, source) : {}),
          ...(sent
            ? { emailId: sent.link.id, email: threadEmailSummaryOf(sent.link, sent.thread) }
            : {}),
          draftId: draft.id,
          ...(deleted ? {} : { draft: draftSummaryOf(draft) }),
        },
      },
    ]
  })
