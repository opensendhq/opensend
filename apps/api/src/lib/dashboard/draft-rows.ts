import { DASHBOARD_ROW_WRITE_TRIES } from '#api/constants/dashboard'
import {
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_DRAFT_OPEN_FIELD,
  DASHBOARD_DRAFT_STATES,
  DASHBOARD_DRAFTS_MANY,
  DASHBOARD_EMAIL_DIRECTION_FIELD,
  DASHBOARD_FILED_FIELD,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FLAGS,
  DASHBOARD_INBOX_LEASE_MS,
  DASHBOARD_LINK_HEAVY_FIELDS,
  DASHBOARD_THREAD_DRAFTS_MAX,
  DASHBOARD_THREAD_ID_FIELD,
  DASHBOARD_THREAD_ROWS_PER_STEP,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { changedRow } from '#api/lib/dashboard/changed-row'
import {
  invalidBecause,
  notFound,
  refused,
  type DashboardError,
} from '#api/lib/dashboard/errors'
import { draftTold } from '#api/lib/dashboard/inbox-events'
import { filesFreed } from '#api/lib/dashboard/inbox-files'
import { threadAt } from '#api/lib/dashboard/inbox-rows'
import { snippetOf } from '#api/lib/dashboard/mail-text'
import { retried } from '#api/lib/dashboard/retried'
import { movedOnAt } from '#api/lib/dashboard/row-text'
import { sendLeaseOf } from '#api/lib/dashboard/send-lease'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardAnsweredEmail,
  DashboardDraftFill,
  DashboardDraftOpened,
  DashboardInboxAuthor,
  DashboardInboxDraftRow,
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardInboxRow,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import type { DashboardInboxSource } from '#api/types/types/dashboard-inboxes'

export const isUnsent = (draft: DashboardInboxDraftRow | null): draft is DashboardInboxDraftRow =>
  draft !== null && draft.state !== DASHBOARD_DRAFT_STATES.SENT

export const draftStuck = (
  ports: DashboardPorts,
  { state, updatedAt }: Pick<DashboardInboxDraftRow, 'state' | 'updatedAt'>,
): boolean =>
  state === DASHBOARD_DRAFT_STATES.SENDING &&
  updatedAt + sendLeaseOf(ports, DASHBOARD_INBOX_LEASE_MS) < ports.now()

export const draftMissed = async (
  store: DashboardStore,
  { workspaceId, id }: DashboardInboxDraftRow,
): Promise<DashboardError> => {
  const held = await store.get(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, workspaceId, id)
  const open = held?.state === DASHBOARD_DRAFT_STATES.OPEN
  return refused(open ? DASHBOARD_REFUSALS.DRAFT_CHANGED : DASHBOARD_REFUSALS.DRAFT_SENT)
}

export const unsentReplyTo = async (
  store: DashboardStore,
  { link }: DashboardAnsweredEmail,
): Promise<DashboardInboxDraftRow | null> => {
  const held = link.draftId
    ? await store.get(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, link.workspaceId, link.draftId)
    : null
  return isUnsent(held) ? held : null
}

const draftNow = (
  { store, ports }: Pick<DashboardTeller, 'store' | 'ports'>,
  { workspaceId, id }: DashboardInboxDraftRow,
): Promise<DashboardInboxDraftRow | null> =>
  retried(ports, () => store.get(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, workspaceId, id))

const unsentIn = async (
  store: DashboardStore,
  { workspaceId, id }: DashboardInboxThreadRow,
): Promise<number> => {
  const { OPEN, SENDING } = DASHBOARD_DRAFT_STATES
  const { total } = await store.list(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, {
    workspaceId,
    filters: { [DASHBOARD_THREAD_ID_FIELD]: id },
    among: { state: [OPEN, SENDING] },
    limit: 1,
    offset: 0,
  })
  return total
}

const draftsCounted = (
  { store, ports }: DashboardTeller,
  { workspaceId, threadId }: DashboardInboxDraftRow,
): Promise<DashboardInboxThreadRow | null> =>
  retried(ports, async () => {
    if (!threadId) return null
    const changed = await changedRow(store, DASHBOARD_COLLECTIONS.INBOX_THREADS, {
      read: () => threadAt(store, workspaceId, threadId),
      held: ({ shelf }) => ({ shelf }),
      change: async (thread) => ({
        ...thread,
        updatedAt: ports.now(),
        drafts: await unsentIn(store, thread),
      }),
    })
    return changed?.after ?? null
  })

const replyClaimed = (
  { store, ports }: DashboardTeller,
  { link }: DashboardAnsweredEmail,
  draftId: string,
): Promise<DashboardInboxEmailRow | null> =>
  retried(
    ports,
    async () =>
      (await store.amend(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link.workspaceId, link.id, {
        at: ports.now(),
        when: { draftId: link.draftId },
        set: { draftId },
      })) ?? store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link.workspaceId, link.id),
  )

const replyReleased = async (
  { store, ports }: DashboardTeller,
  { workspaceId, emailId, id, kind }: DashboardInboxDraftRow,
): Promise<void> => {
  if (!emailId || kind !== DASHBOARD_DRAFT_KINDS.REPLY) return
  await retried(ports, () =>
    store.amend(DASHBOARD_COLLECTIONS.INBOX_EMAILS, workspaceId, emailId, {
      at: ports.now(),
      when: { draftId: id },
      set: { draftId: null },
    }),
  )
}

const sentFilesSince = async (
  store: DashboardStore,
  { workspaceId, startedAt }: DashboardInboxDraftRow,
  threadId: string,
): Promise<DashboardInboxFile[] | null> => {
  const sent = await store.rows(DASHBOARD_COLLECTIONS.INBOX_EMAILS, {
    workspaceId,
    filters: {
      [DASHBOARD_THREAD_ID_FIELD]: threadId,
      [DASHBOARD_EMAIL_DIRECTION_FIELD]: DASHBOARD_INBOX_DIRECTIONS.OUTBOUND,
      [DASHBOARD_FILED_FIELD]: DASHBOARD_INBOX_FLAGS.YES,
    },
    since: startedAt - DASHBOARD_INBOX_LEASE_MS,
    without: DASHBOARD_LINK_HEAVY_FIELDS,
    limit: DASHBOARD_THREAD_ROWS_PER_STEP,
    offset: 0,
  })
  return sent.length < DASHBOARD_THREAD_ROWS_PER_STEP ? sent.flatMap(({ files }) => files) : null
}

export const strayFilesFreed = (
  at: Pick<DashboardTeller, 'store' | 'ports'>,
  draft: DashboardInboxDraftRow,
  files: readonly DashboardInboxFile[],
): Promise<void> =>
  afterwards(undefined, 'draft_files_freed', async () => {
    const { store, ports } = at
    const { workspaceId, inboxId, threadId } = draft
    if (files.length === 0) return
    const [held, sent] = await Promise.all([
      draftNow(at, draft),
      threadId ? retried(ports, () => sentFilesSince(store, draft, threadId)) : [],
    ])
    if (!sent) return
    const named = new Set([...(held?.files ?? []), ...sent].map(({ key }) => key))
    await filesFreed(
      store,
      ports,
      { id: inboxId, workspaceId },
      files.filter(({ key }) => !named.has(key)),
    )
  })

const draftUndone = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  draft: DashboardInboxDraftRow,
): Promise<void> => {
  const { store, ports } = teller
  await retried(ports, () =>
    store.remove(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, draft.workspaceId, draft.id),
  )
  await Promise.all([
    filesFreed(store, ports, inbox, draft.files),
    draftsCounted(teller, draft),
    replyReleased(teller, draft),
  ])
}

export const draftAdded = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  answered: DashboardAnsweredEmail | null,
  fill: DashboardDraftFill,
  by: DashboardInboxAuthor,
): Promise<DashboardDraftOpened> => {
  const { store, ports } = teller
  const now = ports.now()
  const made: DashboardInboxDraftRow = {
    id: ports.id(DASHBOARD_ID_PREFIXES.DRAFT),
    workspaceId: inbox.workspaceId,
    createdAt: now,
    updatedAt: now,
    startedAt: now,
    inboxId: inbox.id,
    openIn: inbox.id,
    threadId: answered?.thread.id ?? null,
    emailId: answered?.link.id ?? null,
    ...fill,
    state: DASHBOARD_DRAFT_STATES.OPEN,
    snippet: snippetOf(fill.text, fill.html),
    source: by.source,
    author: by.author,
    sentAt: null,
    sentId: null,
  }
  await retried(ports, () => store.insert(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, made)).catch(
    async (cause: unknown) => {
      await strayFilesFreed(teller, made, made.files)
      throw cause
    },
  )
  if (answered && fill.kind === DASHBOARD_DRAFT_KINDS.REPLY) {
    const link = await replyClaimed(teller, answered, made.id)
    if (link?.draftId !== made.id) {
      await draftUndone(teller, inbox, made)
      if (!link) throw notFound(DASHBOARD_OBJECTS.THREAD_EMAIL, answered.link.id)
      const first = await unsentReplyTo(store, { ...answered, link })
      if (first) return { draft: first, made: false }
      throw refused(DASHBOARD_REFUSALS.DRAFT_SENT)
    }
  }
  const [housed, thread] = await Promise.all([
    retried(ports, () =>
      store.get(DASHBOARD_COLLECTIONS.INBOXES, inbox.workspaceId, inbox.id),
    ),
    draftsCounted(teller, made),
  ])
  if (!housed || (answered && !thread)) {
    await draftUndone(teller, inbox, made)
    throw housed && answered
      ? notFound(DASHBOARD_OBJECTS.THREAD_EMAIL, answered.link.id)
      : notFound(DASHBOARD_OBJECTS.INBOX, inbox.id)
  }
  if (thread && thread.drafts > DASHBOARD_THREAD_DRAFTS_MAX) {
    await draftUndone(teller, inbox, made)
    throw invalidBecause(DASHBOARD_DRAFTS_MANY)
  }
  await draftTold(
    teller,
    DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_CREATED,
    inbox,
    made,
    thread,
    by.source,
  )
  return { draft: made, made: true }
}

const holdsFiles = (
  { files }: DashboardInboxDraftRow,
  wanted: readonly DashboardInboxFile[],
): boolean => {
  const held = new Set(files.map(({ id }) => id))
  return wanted.every(({ id }) => held.has(id))
}

export const draftEdited = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  known: DashboardInboxDraftRow,
  change: Partial<DashboardDraftFill>,
  source: DashboardInboxSource,
  exact = false,
): Promise<DashboardInboxDraftRow | null> => {
  const { store, ports } = teller
  const own = new Set(known.files.map(({ id }) => id))
  const given = change.files ?? []
  const wanted = given.filter(({ id }) => own.has(id))
  const handled = new Map(given.map((file) => [file.id, file]))
  const changed = await changedRow(store, DASHBOARD_COLLECTIONS.INBOX_DRAFTS, {
    known,
    read: async () => {
      const row = await store.get(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, known.workspaceId, known.id)
      if (row?.state !== DASHBOARD_DRAFT_STATES.OPEN || !holdsFiles(row, wanted)) return null
      return !exact || row.createdAt === known.createdAt ? row : null
    },
    held: () => ({
      state: DASHBOARD_DRAFT_STATES.OPEN,
      ...(exact ? { createdAt: known.createdAt } : {}),
    }),
    change: (row) => {
      for (const file of row.files) handled.set(file.id, file)
      const now = movedOnAt(ports.now(), row.updatedAt)
      const next = { ...row, ...change, createdAt: now, updatedAt: now }
      return { ...next, snippet: snippetOf(next.text, next.html) }
    },
  }).catch(async (cause: unknown) => {
    await strayFilesFreed(teller, known, [...handled.values()])
    throw cause
  })
  if (!changed) return null
  const { before, after } = changed
  const kept = new Set(after.files.map(({ id }) => id))
  await filesFreed(
    store,
    ports,
    inbox,
    before.files.filter(({ id }) => !kept.has(id)),
  )
  await draftTold(
    teller,
    DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_UPDATED,
    inbox,
    after,
    undefined,
    source,
  )
  return after
}

const removedAsRead = async (
  at: Pick<DashboardTeller, 'store' | 'ports'>,
  draft: DashboardInboxDraftRow,
): Promise<boolean> => {
  const { workspaceId, inboxId, id, state, createdAt } = draft
  try {
    const removed = await at.store.removeWhere(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, {
      workspaceId,
      since: createdAt,
      until: createdAt,
      filters: { [DASHBOARD_DRAFT_OPEN_FIELD]: inboxId, id, state },
    })
    return removed > 0
  } catch {
    return (await draftNow(at, draft)) === null
  }
}

const draftTaken = async (
  at: Pick<DashboardTeller, 'store' | 'ports'>,
  draft: DashboardInboxDraftRow,
  unchanged: boolean,
): Promise<DashboardInboxDraftRow | null> => {
  let held: DashboardInboxDraftRow | null = draft
  for (let left = DASHBOARD_ROW_WRITE_TRIES; left > 0; left -= 1) {
    if (held?.state !== DASHBOARD_DRAFT_STATES.OPEN) return null
    if (await removedAsRead(at, held)) return held
    held = unchanged ? null : await draftNow(at, draft)
  }
  return null
}

export const draftEnded = async (
  at: Pick<DashboardTeller, 'store' | 'ports'>,
  draft: DashboardInboxDraftRow,
): Promise<DashboardInboxDraftRow | null> => {
  let held: DashboardInboxDraftRow | null = draft
  for (let left = DASHBOARD_ROW_WRITE_TRIES; left > 0; left -= 1) {
    if (!isUnsent(held)) return held
    if (await removedAsRead(at, held)) return held
    held = await draftNow(at, draft)
  }
  return null
}

export const draftDropped = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  draft: DashboardInboxDraftRow,
  source: DashboardInboxSource,
  unchanged = false,
): Promise<boolean> => {
  const { store, ports } = teller
  const taken = await draftTaken(teller, draft, unchanged)
  if (!taken) return false
  const [thread] = await Promise.all([
    draftsCounted(teller, taken),
    replyReleased(teller, taken),
    filesFreed(store, ports, inbox, taken.files),
  ])
  await draftTold(
    teller,
    DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_DELETED,
    inbox,
    taken,
    thread,
    source,
  )
  return true
}

export const draftGone = async (
  teller: DashboardTeller,
  draft: DashboardInboxDraftRow,
): Promise<DashboardInboxThreadRow | null> => {
  const [thread] = await Promise.all([draftsCounted(teller, draft), replyReleased(teller, draft)])
  return thread
}
