import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_ASSIGNEE_NOBODY,
  DASHBOARD_DRAFT_STATES,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_MOVES,
  DASHBOARD_INBOX_NOTHING,
  DASHBOARD_LABEL_NAME_MAX,
  DASHBOARD_LABEL_PREFIX,
  DASHBOARD_LABELS_MAX,
  DASHBOARD_NOTES_MAX,
  DASHBOARD_THREAD_DRAFTS_SHOWN,
  DASHBOARD_THREAD_EMAILS_MAX,
  DASHBOARD_THREAD_EMAILS_SIZE,
  DASHBOARD_THREAD_ID_FIELD,
  DASHBOARD_THREAD_LABEL_WHERE,
  DASHBOARD_THREAD_QUERY_MAX,
  DASHBOARD_THREAD_STATUSES,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { EMAIL_ADDRESS_MAX } from '#api/constants/email-address'
import { begun } from '#api/lib/dashboard/ask-once'
import { draftStuck } from '#api/lib/dashboard/draft-rows'
import { invalidBecause, notFound } from '#api/lib/dashboard/errors'
import { refuseSandbox } from '#api/lib/dashboard/inbound'
import {
  assigneeNamed,
  inboxNamed,
  inboxOfThread,
  labelIdsOf,
  threadNamed,
} from '#api/lib/dashboard/inbox-access'
import { assigneeOf, threadMovedTold } from '#api/lib/dashboard/inbox-events'
import { draftLinksOf } from '#api/lib/dashboard/inbox-files'
import { inboxKey } from '#api/lib/dashboard/inbox-input'
import { threadErased } from '#api/lib/dashboard/inbox-remove'
import { authorOf, inboxFlagOf } from '#api/lib/dashboard/inbox-rows'
import {
  draftViewOf,
  threadEmailView,
  threadEmailViewOf,
  threadFoundView,
  threadNoteOf,
  threadSummary,
  threadSummaryOf,
  threadView,
} from '#api/lib/dashboard/inbox-views'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { removedOf, rowPageOf } from '#api/lib/dashboard/page'
import { dashboardId, listOf, pageInput, removedView } from '#api/lib/dashboard/schemas'
import { tellerOf } from '#api/lib/dashboard/teller'
import { linksInRoom, threadBodies } from '#api/lib/dashboard/thread-bodies'
import { threadChanged } from '#api/lib/dashboard/thread-change'
import {
  asksEmails,
  directionIn,
  emailMatchOf,
  foldersFor,
  searchOf,
  threadMatchOf,
} from '#api/lib/dashboard/thread-search'
import { mayReadMail, threadAbout } from '#api/lib/dashboard/tool-preview'
import type {
  DashboardContext,
  DashboardListInput,
  DashboardListView,
} from '#api/types/interfaces/dashboard'
import type { DashboardToolPreview } from '#api/types/interfaces/dashboard-surfaces'
import type {
  DashboardInboxDraftRow,
  DashboardInboxRow,
  DashboardInboxThreadRow,
  DashboardThreadWanted,
} from '#api/types/interfaces/dashboard-inboxes'
import { z } from 'zod'

const labelKey = z.string().trim().min(1).max(DASHBOARD_LABEL_NAME_MAX)

const labelKeys = z.array(labelKey).max(DASHBOARD_LABELS_MAX)

export const byThread = z.object({ id: dashboardId.describe('The id of the thread.') })

export const threadListInput = pageInput.extend({
  q: z
    .string()
    .trim()
    .max(DASHBOARD_THREAD_QUERY_MAX)
    .optional()
    .describe(
      'Words to look for in the emails of a thread. `"two words"` is a phrase and `-word` leaves out. Also `from:`, `to:`, `cc:`, `bcc:`, `label:`, `in:inbox`, `is:unread`, `has:attachment`, `after:2026-12-01` and `before:2026-12-31`.',
    ),
  inbox: inboxKey.optional().describe('Only threads of this inbox, by its id or its address.'),
  folder: z
    .nativeEnum({ ...DASHBOARD_INBOX_FOLDERS })
    .optional()
    .describe(
      'Only this folder. `sent` has every thread you wrote in. Without it you get `inbox`, or `inbox`, `archive` and `sent` once you search or filter by label or assignee.',
    ),
  label: labelKey.optional().describe('Only threads with this label, by its id or its name.'),
  status: z
    .nativeEnum({ ...DASHBOARD_THREAD_STATUSES })
    .optional()
    .describe('Only threads that are `read`, or that are `unread`.'),
  assignee: z
    .string()
    .trim()
    .min(1)
    .max(EMAIL_ADDRESS_MAX)
    .optional()
    .describe(
      `Only threads this member takes care of, by their id or address. \`${DASHBOARD_ASSIGNEE_NOBODY}\` for those nobody does.`,
    ),
})

export const threadUpdateInput = byThread
  .extend({
    folder: z
      .nativeEnum({ ...DASHBOARD_INBOX_MOVES })
      .optional()
      .describe('Where to move it. What is in the trash is deleted after 30 days.'),
    read: z.boolean().optional().describe('Marks every email in it as read, or as unread.'),
    labels: labelKeys
      .optional()
      .describe('The labels it should have in place of those it has, by id or name.'),
    addLabels: labelKeys.optional().describe('Labels to add, by id or name.'),
    removeLabels: labelKeys.optional().describe('Labels to take off, by id or name.'),
    assignee: z
      .string()
      .trim()
      .min(1)
      .max(EMAIL_ADDRESS_MAX)
      .nullable()
      .optional()
      .describe('The member who takes care of it, by their id or address. `null` for nobody.'),
  })
  .refine(
    ({ id: _id, ...given }) => Object.values(given).some((value) => value !== undefined),
    DASHBOARD_INBOX_NOTHING,
  )

export const threadEmailsInput = pageInput.omit({ q: true }).extend({
  id: byThread.shape.id,
  limit: z.coerce
    .number<number>()
    .int()
    .min(1)
    .max(DASHBOARD_THREAD_EMAILS_MAX)
    .default(DASHBOARD_THREAD_EMAILS_SIZE)
    .describe('How many emails to return, from 1 to 50. Without it you get 25.'),
})

export const threadsShown = async (
  { store, actor }: DashboardContext,
  rows: readonly DashboardInboxThreadRow[],
  known: readonly DashboardInboxRow[] = [],
): Promise<z.input<typeof threadSummary>[]> => {
  const { workspaceId } = actor
  const held = new Set(known.map(({ id }) => id))
  const missing = [...new Set(rows.map(({ inboxId }) => inboxId))].filter((id) => !held.has(id))
  const people = [...new Set(rows.flatMap(({ assigneeId }) => (assigneeId ? [assigneeId] : [])))]
  const [inboxes, members] = await Promise.all([
    missing.length > 0 ? store.getMany(DASHBOARD_COLLECTIONS.INBOXES, workspaceId, missing) : [],
    people.length > 0 ? store.getMany(DASHBOARD_COLLECTIONS.MEMBERS, workspaceId, people) : [],
  ])
  const inboxById = new Map([...known, ...inboxes].map((inbox) => [inbox.id, inbox]))
  const memberById = new Map(members.map((member) => [member.id, member]))
  return rows.map((row) =>
    threadSummaryOf(
      row,
      inboxById.get(row.inboxId)?.labels ?? [],
      memberById.get(row.assigneeId) ?? null,
    ),
  )
}

const labelsAsked = (inbox: DashboardInboxRow | null, keys: string[]): string[] => {
  if (inbox) return labelIdsOf(inbox.labels, keys)
  if (keys.every((key) => key.startsWith(DASHBOARD_LABEL_PREFIX))) return keys
  throw invalidBecause(DASHBOARD_THREAD_LABEL_WHERE)
}

const matchedIn = async (
  { store, actor }: DashboardContext,
  wanted: DashboardThreadWanted,
  rows: readonly DashboardInboxThreadRow[],
): Promise<Map<string, string>> => {
  if (!asksEmails(wanted.search)) return new Map()
  const { INBOUND, OUTBOUND } = DASHBOARD_INBOX_DIRECTIONS
  const found = await Promise.all(
    [null, INBOUND, OUTBOUND].map((direction) => {
      const ids = rows
        .filter(({ folder }) => directionIn(wanted.folders, folder) === direction)
        .map(({ id }) => id)
      return ids.length === 0
        ? []
        : store.newest(DASHBOARD_COLLECTIONS.INBOX_EMAILS, DASHBOARD_THREAD_ID_FIELD, {
            ...emailMatchOf(actor.workspaceId, wanted, direction),
            among: { [DASHBOARD_THREAD_ID_FIELD]: ids },
          })
    }),
  )
  return new Map(found.flat().map(({ value, id }) => [value, id]))
}

export const foundThreads = async (
  context: DashboardContext,
  wanted: DashboardThreadWanted,
  page: DashboardListInput,
): Promise<DashboardListView<z.input<typeof threadFoundView>>> => {
  const { inbox } = wanted
  const found = await rowPageOf(
    context.store,
    DASHBOARD_COLLECTIONS.INBOX_THREADS,
    threadMatchOf(context.actor.workspaceId, wanted),
    page,
  )
  const [shown, matched] = await Promise.all([
    threadsShown(context, found.data, inbox ? [inbox] : []),
    matchedIn(context, wanted, found.data),
  ])
  return {
    ...found,
    data: shown.map((thread) => ({ ...thread, matchedEmailId: matched.get(thread.id) ?? null })),
  }
}

export const listThreads = async (
  context: DashboardContext,
  { q, inbox: key, folder, label, status, assignee, ...page }: z.output<typeof threadListInput>,
) => {
  refuseSandbox(context)
  const search = searchOf(q ?? '')
  const [inbox, assigneeId] = await Promise.all([
    key ? inboxNamed(context, key) : null,
    assignee ? assigneeNamed(context, assignee) : null,
  ])
  const labels = [...(label ? [label] : []), ...search.labels]
  return foundThreads(
    context,
    {
      inbox,
      folders: foldersFor(folder, search, labels.length > 0 || assigneeId !== null),
      labelIds: labelsAsked(inbox, labels),
      read: status ? inboxFlagOf(status === DASHBOARD_THREAD_STATUSES.READ) : search.read,
      assigneeId,
      search,
    },
    page,
  )
}

const notesOf = ({ store, actor }: DashboardContext, threadId: string) =>
  store.rows(DASHBOARD_COLLECTIONS.INBOX_NOTES, {
    workspaceId: actor.workspaceId,
    filters: { [DASHBOARD_THREAD_ID_FIELD]: threadId },
    limit: DASHBOARD_NOTES_MAX,
    offset: 0,
    oldestFirst: true,
  })

const openDraftsOf = async (
  { store, ports, actor }: DashboardContext,
  threadId: string,
): Promise<DashboardInboxDraftRow[]> => {
  const { OPEN, SENDING } = DASHBOARD_DRAFT_STATES
  const drafts = await store.rows(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, {
    workspaceId: actor.workspaceId,
    filters: { [DASHBOARD_THREAD_ID_FIELD]: threadId },
    among: { state: [OPEN, SENDING] },
    limit: DASHBOARD_THREAD_DRAFTS_SHOWN,
    offset: 0,
  })
  const now = ports.now()
  return drafts.filter((draft) => draft.state === OPEN || draftStuck(draft, now))
}

export const threadShown = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
  thread: DashboardInboxThreadRow,
): Promise<z.input<typeof threadSummary>> =>
  threadSummaryOf(thread, inbox.labels, await assigneeOf(context.store, thread))

export const getThread = async (context: DashboardContext, input: z.output<typeof byThread>) => {
  const beside = begun(Promise.all([notesOf(context, input.id), openDraftsOf(context, input.id)]))
  const thread = await threadNamed(context, input.id)
  const [inbox, assignee, [notes, drafts]] = await Promise.all([
    inboxOfThread(context, thread),
    assigneeOf(context.store, thread),
    beside,
  ])
  const { ports } = context
  return {
    ...threadSummaryOf(thread, inbox.labels, assignee),
    notes: notes.map(threadNoteOf),
    openDrafts: await Promise.all(
      drafts.map(async (draft) => draftViewOf(draft, await draftLinksOf(ports, draft))),
    ),
  }
}

export const listThreadEmails = async (
  context: DashboardContext,
  { id, ...page }: z.output<typeof threadEmailsInput>,
  cutShort = false,
) => {
  const { store, actor } = context
  const { workspaceId } = actor
  const [thread, found] = await Promise.all([
    threadNamed(context, id),
    begun(
      rowPageOf(
        store,
        DASHBOARD_COLLECTIONS.INBOX_EMAILS,
        { workspaceId, filters: { [DASHBOARD_THREAD_ID_FIELD]: id } },
        { ...page, oldestFirst: true },
      ),
    ),
  ])
  const inRoom = cutShort ? linksInRoom(found.data, page.before !== undefined) : found.data
  const links = found.data.filter((link) => inRoom.includes(link))
  const bodies = await threadBodies(context, links)
  return {
    ...found,
    hasMore: found.hasMore || links.length < found.data.length,
    data: links.flatMap((link, index) => {
      const body = bodies[index]
      return body ? [threadEmailViewOf(link, thread, body)] : []
    }),
  }
}

export const updateThread = async (
  context: DashboardContext,
  input: z.output<typeof threadUpdateInput>,
) => {
  const { id, folder, read, labels, addLabels, removeLabels, assignee } = input
  const thread = await threadNamed(context, id)
  const [inbox, assigneeId] = await Promise.all([
    inboxOfThread(context, thread),
    assignee === undefined ? undefined : assigneeNamed(context, assignee),
  ])
  const changed = await threadChanged(
    tellerOf(context),
    inbox,
    thread,
    {
      folder,
      read,
      labelIds: labels && labelIdsOf(inbox.labels, labels),
      addLabelIds: addLabels && labelIdsOf(inbox.labels, addLabels),
      removeLabelIds: removeLabels && labelIdsOf(inbox.labels, removeLabels),
      assigneeId,
    },
    authorOf(context),
  )
  if (!changed) throw notFound(DASHBOARD_OBJECTS.THREAD, id)
  return threadShown(context, inbox, changed)
}

export const removeThreadPreview = async (
  context: DashboardContext,
  input: z.output<typeof byThread>,
): Promise<DashboardToolPreview> => {
  const thread = await threadNamed(context, input.id)
  return { pinned: {}, shown: mayReadMail(context) ? threadAbout(thread) : {} }
}

export const removeThread = async (context: DashboardContext, input: z.output<typeof byThread>) => {
  const { store, ports } = context
  const thread = await threadNamed(context, input.id)
  const inbox = await inboxOfThread(context, thread)
  const { startedAt } = thread
  if (await threadErased(store, ports, thread, { startedAt })) {
    const trashed = { ...thread, folder: DASHBOARD_INBOX_FOLDERS.TRASH }
    await threadMovedTold(tellerOf(context), inbox, thread, trashed, authorOf(context))
  }
  return removedOf(DASHBOARD_OBJECTS.THREAD, thread.id)
}

export const threadsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.THREADS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List threads',
  description:
    'The threads of your inboxes, the one that was active last first. Search their emails with `q`, or narrow them by inbox, folder, label, assignee and whether they were read.',
  ask: 'Which unread threads in support@mail.example.com talk about a refund?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_THREADS },
  input: threadListInput,
  output: listOf(threadFoundView),
  sample: { inbox: 'inb_01', q: 'invoice' },
  run: listThreads,
})

export const threadsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.THREADS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve thread',
  description:
    'One thread with the notes of your team and the drafts that wait in it. `threads.emails` answers its emails.',
  ask: 'Who takes care of the thread thr_01, and what did we note on it?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_THREAD },
  input: byThread,
  output: threadView,
  sample: { id: 'thr_01' },
  run: getThread,
})

export const threadsEmails = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.THREADS,
  call: DASHBOARD_CALLS.EMAILS,
  title: 'List the emails of a thread',
  description:
    'What was received and sent in one thread, oldest first, each with its text, its HTML and links to its files. When they are very long, the older ones of the page come without their text and say so. Reading them this way marks nothing as read.',
  ask: 'What did the customer write in the thread thr_01?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_THREAD_EMAILS },
  input: threadEmailsInput,
  output: listOf(threadEmailView),
  sample: { id: 'thr_01' },
  run: listThreadEmails,
})

export const threadsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.THREADS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update thread',
  description:
    'Moves a thread to another folder, marks it as read or unread, changes its labels or gives it to a member. What you leave out stays as it is.',
  ask: 'Archive the thread thr_01 and label it Billing.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_THREAD },
  input: threadUpdateInput,
  output: threadSummary,
  sample: { id: 'thr_01', folder: 'archive', addLabels: ['Billing'] },
  run: updateThread,
})

export const threadsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.THREADS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete thread',
  description:
    'Deletes a thread at once and for good, with its notes, its drafts and the files that were sent from it. To be able to bring it back for 30 days, move it to the trash with `threads.update` instead. Its emails stay among the sent and the received ones.',
  ask: 'Delete the thread thr_01 for good.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_THREAD },
  input: byThread,
  output: removedView,
  sample: { id: 'thr_01' },
  asToolPreview: removeThreadPreview,
  run: removeThread,
})
