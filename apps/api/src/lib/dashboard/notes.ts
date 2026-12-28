import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_NOTE_MAX,
  DASHBOARD_NOTE_NOBODY,
  DASHBOARD_NOTES_MANY,
  DASHBOARD_NOTES_MAX,
  DASHBOARD_THREAD_ID_FIELD,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { invalidBecause, notFound } from '#api/lib/dashboard/errors'
import { threadNamed } from '#api/lib/dashboard/inbox-access'
import { authorOf, threadAt } from '#api/lib/dashboard/inbox-rows'
import { threadNoteOf, threadNoteView } from '#api/lib/dashboard/inbox-views'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { removedOf } from '#api/lib/dashboard/page'
import { retried } from '#api/lib/dashboard/retried'
import { dashboardId, removedView } from '#api/lib/dashboard/schemas'
import { byThread } from '#api/lib/dashboard/threads'
import { mayReadMail, shownText } from '#api/lib/dashboard/tool-preview'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type { DashboardInboxNoteRow } from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardToolPreview } from '#api/types/interfaces/dashboard-surfaces'
import { z } from 'zod'

export const noteCreateInput = byThread.extend({
  text: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NOTE_MAX)
    .describe('What to note, 10,000 characters at most.'),
})

export const byNote = byThread.extend({ note: dashboardId.describe('The id of the note.') })

export const createNote = async (
  context: DashboardContext,
  { id, text }: z.output<typeof noteCreateInput>,
) => {
  const { store, ports, defer } = context
  const { workspaceId } = context.actor
  const [thread, held] = await Promise.all([
    threadNamed(context, id),
    store.list(DASHBOARD_COLLECTIONS.INBOX_NOTES, {
      workspaceId,
      filters: { [DASHBOARD_THREAD_ID_FIELD]: id },
      limit: 1,
      offset: 0,
    }),
  ])
  if (held.total >= DASHBOARD_NOTES_MAX) throw invalidBecause(DASHBOARD_NOTES_MANY)
  const { source, author, userId } = authorOf(context)
  const now = ports.now()
  const made = await store.put(DASHBOARD_COLLECTIONS.INBOX_NOTES, {
    id: ports.id(DASHBOARD_ID_PREFIXES.NOTE),
    workspaceId,
    createdAt: now,
    updatedAt: now,
    inboxId: thread.inboxId,
    threadId: thread.id,
    text,
    author: author ?? DASHBOARD_NOTE_NOBODY,
    userId,
    source,
  })
  await afterwards(defer, 'note_kept', () =>
    retried(ports, async () => {
      if (await threadAt(store, workspaceId, thread.id)) return
      await store.remove(DASHBOARD_COLLECTIONS.INBOX_NOTES, workspaceId, made.id)
    }),
  )
  return threadNoteOf(made)
}

const noteNamed = async (
  context: DashboardContext,
  { id, note }: z.output<typeof byNote>,
): Promise<DashboardInboxNoteRow> => {
  const [thread, held] = await Promise.all([
    threadNamed(context, id),
    context.store.get(DASHBOARD_COLLECTIONS.INBOX_NOTES, context.actor.workspaceId, note),
  ])
  if (held?.threadId !== thread.id) throw notFound(DASHBOARD_OBJECTS.NOTE, note)
  return held
}

export const removeNotePreview = async (
  context: DashboardContext,
  input: z.output<typeof byNote>,
): Promise<DashboardToolPreview> => {
  const { text, author } = await noteNamed(context, input)
  return { pinned: {}, shown: mayReadMail(context) ? { author, text: shownText(text) } : {} }
}

export const removeNote = async (
  context: DashboardContext,
  input: z.output<typeof byNote>,
) => {
  const { id, workspaceId } = await noteNamed(context, input)
  await context.store.remove(DASHBOARD_COLLECTIONS.INBOX_NOTES, workspaceId, id)
  return removedOf(DASHBOARD_OBJECTS.NOTE, id)
}

export const notesCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.NOTES,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Add note',
  description:
    'Writes a note on a thread for your team. The people you write with never see it, and it is never sent.',
  ask: 'Note on the thread thr_01 that finance is looking into it.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_THREAD_NOTES },
  input: noteCreateInput,
  output: threadNoteView,
  sample: { id: 'thr_01', text: 'Finance is looking into it.' },
  run: createNote,
})

export const notesRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.NOTES,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete note',
  description: 'Deletes a note from a thread.',
  ask: 'Delete the note note_01 of the thread thr_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_THREAD_NOTE },
  input: byNote,
  output: removedView,
  sample: { id: 'thr_01', note: 'note_01' },
  asToolPreview: removeNotePreview,
  run: removeNote,
})
