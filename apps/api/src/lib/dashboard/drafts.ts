import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_BODY_FIELDS,
  DASHBOARD_RECIPIENTS_MAX,
  DASHBOARD_TEXT_MAX,
} from '#api/constants/dashboard'
import { DASHBOARD_ATTACHMENTS_MAX } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_DRAFT_EMPTY,
  DASHBOARD_DRAFT_KEY,
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_DRAFT_OPEN_FIELD,
  DASHBOARD_DRAFT_STATES,
  DASHBOARD_DRAFT_WHERE,
  DASHBOARD_DRAFTS_MANY,
  DASHBOARD_INBOX_NOTHING,
  DASHBOARD_THREAD_DRAFTS_MAX,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_TOOL_FILES } from '#api/constants/dashboard-surfaces'
import {
  draftAdded,
  draftDropped,
  draftEdited,
  draftMissed,
  draftStuck,
  strayFilesFreed,
  unsentReplyTo,
} from '#api/lib/dashboard/draft-rows'
import { manyOf } from '#api/lib/dashboard/draft-lookups'
import { attachmentInput, attachmentsInput, idempotencyKey } from '#api/lib/dashboard/email-input'
import { invalidBecause, notFound, refused } from '#api/lib/dashboard/errors'
import { limitRefusedNow } from '#api/lib/dashboard/plan-usage'
import { idempotent } from '#api/lib/dashboard/idempotency'
import { refuseSandbox } from '#api/lib/dashboard/inbound'
import { inboxNamed } from '#api/lib/dashboard/inbox-access'
import { draftLinksOf, filesGiven, filesKept } from '#api/lib/dashboard/inbox-files'
import { inboxKey } from '#api/lib/dashboard/inbox-input'
import { authorOf } from '#api/lib/dashboard/inbox-rows'
import {
  draftSummary,
  draftSummaryOf,
  draftView,
  draftViewOf,
} from '#api/lib/dashboard/inbox-views'
import {
  draftPeople,
  draftSubject,
  letterBody,
} from '#api/lib/dashboard/letter-input'
import { cutText, forwardedSubject, repliedSubject } from '#api/lib/dashboard/mail-text'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { removedOf, rowPageOf } from '#api/lib/dashboard/page'
import { dashboardId, listOf, pageInput, removedView } from '#api/lib/dashboard/schemas'
import { tellerOf } from '#api/lib/dashboard/teller'
import { answeredEmail } from '#api/lib/dashboard/thread-letters'
import { answerPeople, withoutRepeats } from '#api/lib/dashboard/thread-people'
import { draftAbout, mayReadMail } from '#api/lib/dashboard/tool-preview'
import type { DashboardContext, DashboardEmailFile } from '#api/types/interfaces/dashboard'
import type { DashboardToolPreview } from '#api/types/interfaces/dashboard-surfaces'
import type {
  DashboardAnsweredEmail,
  DashboardAnswerPeople,
  DashboardDraftFill,
  DashboardDraftOpened,
  DashboardDraftReceipt,
  DashboardInboxDraftRow,
  DashboardInboxFile,
  DashboardInboxRow,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardDraftKind } from '#api/types/types/dashboard-inboxes'
import { z } from 'zod'

export const byDraft = z.object({ id: dashboardId.describe('The id of the draft.') })

export const draftKey = idempotencyKey.describe(
  'A key of your own. A repeat with the same key within a day answers with the first result.',
)

const takesFiles = z
  .boolean()
  .optional()
  .describe(
    'For a forward: whether the files of the email go along. They do unless you say `false`.',
  )

export const draftVersion = z
  .string()
  .datetime({ offset: true })
  .optional()
  .describe(
    'The `updatedAt` of the draft as you read it. When somebody changed the draft since, nothing happens and you get `draft_changed`.',
  )

export const draftListInput = pageInput.extend({
  inbox: inboxKey.optional().describe('Only drafts of this inbox, by its id or its address.'),
})

export const draftCreateInput = z.object({
  inbox: inboxKey
    .optional()
    .describe(
      'The inbox it is sent from, by id or address. Needed for a new email, and known from `email` otherwise.',
    ),
  email: dashboardId
    .optional()
    .describe('The id of the email of a thread that it answers or forwards.'),
  kind: z
    .nativeEnum({ ...DASHBOARD_DRAFT_KINDS })
    .optional()
    .describe('`reply` or `forward` when you give `email`, and `new` when you do not.'),
  replyAll: z
    .boolean()
    .optional()
    .describe('Makes a reply go to everyone on the email, not only to who wrote it.'),
  to: draftPeople
    .optional()
    .describe('Who it goes to. A reply without it goes to who wrote the email.'),
  cc: draftPeople.optional().describe('Who gets a copy.'),
  bcc: draftPeople.optional().describe('Who gets a copy without the others seeing.'),
  subject: draftSubject
    .optional()
    .describe('The subject line. A reply or a forward without it keeps the one of the thread.'),
  html: letterBody.optional().describe('The text as HTML.'),
  text: letterBody.optional().describe('The text as plain text.'),
  attachments: attachmentsInput
    .optional()
    .describe('Files to keep with it. Up to 10, and 10 MB together.'),
  withFiles: takesFiles,
  idempotencyKey: draftKey,
})

export const draftUpdateInput = byDraft
  .extend({
    to: draftPeople.optional().describe('Who it goes to, in place of who it went to.'),
    cc: draftPeople.optional().describe('Who gets a copy.'),
    bcc: draftPeople.optional().describe('Who gets a copy without the others seeing.'),
    subject: draftSubject.optional().describe('The subject line.'),
    html: letterBody
      .nullable()
      .optional()
      .describe('The text as HTML. `html` and `text` replace each other: give both to keep both.'),
    text: letterBody.nullable().optional().describe('The text as plain text.'),
    attachments: z
      .array(z.union([z.object({ id: dashboardId.describe('The id of a file it has.') }).strict(), attachmentInput]))
      .max(DASHBOARD_ATTACHMENTS_MAX)
      .optional()
      .describe(
        'All the files it should have: `{ "id": "file_01" }` keeps one it has, and a new one is given like any attachment.',
      ),
    withFiles: takesFiles,
    updatedAt: draftVersion,
  })
  .refine(
    ({ id: _id, updatedAt: _seen, ...given }) => Object.values(given).some((value) => value !== undefined),
    DASHBOARD_INBOX_NOTHING,
  )

export const draftNamed = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardInboxDraftRow> => {
  refuseSandbox(context)
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.INBOX_DRAFTS,
    context.actor.workspaceId,
    id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.DRAFT, id)
  return row
}

export const refuseChanged = (draft: DashboardInboxDraftRow, seen: string | undefined): void => {
  if (seen !== undefined && Date.parse(seen) !== draft.createdAt) {
    throw refused(DASHBOARD_REFUSALS.DRAFT_CHANGED)
  }
}

const draftToChange = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardInboxDraftRow> => {
  const { store, ports } = context
  const draft = await draftNamed(context, id)
  const now = ports.now()
  if (!draftStuck(draft, now)) return draft
  const freed = await store.amend(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, draft.workspaceId, id, {
    at: now,
    when: { state: draft.state, updatedAt: draft.updatedAt },
    set: { state: DASHBOARD_DRAFT_STATES.OPEN },
  })
  return freed ?? draft
}

export const inboxOfDraft = async (
  { store }: DashboardContext,
  { workspaceId, inboxId, id }: DashboardInboxDraftRow,
): Promise<DashboardInboxRow> => {
  const inbox = await store.get(DASHBOARD_COLLECTIONS.INBOXES, workspaceId, inboxId)
  if (!inbox) throw notFound(DASHBOARD_OBJECTS.DRAFT, id)
  return inbox
}

export const draftShown = async (
  { store, ports }: DashboardContext,
  draft: DashboardInboxDraftRow,
): Promise<z.input<typeof draftView>> => {
  const [links, sent] = await Promise.all([
    draftLinksOf(ports, draft),
    draft.sentId
      ? store.get(DASHBOARD_COLLECTIONS.EMAILS, draft.workspaceId, draft.sentId)
      : null,
  ])
  const body = sent ? { html: sent.html, text: sent.text } : {}
  return { ...draftViewOf(draft, links), ...body }
}

export const listDrafts = async (
  context: DashboardContext,
  { inbox: key, q, ...page }: z.output<typeof draftListInput>,
) => {
  refuseSandbox(context)
  const inbox = key ? await inboxNamed(context, key) : null
  const { SENT: _sent, ...unsent } = DASHBOARD_DRAFT_STATES
  const found = await rowPageOf(
    context.store,
    DASHBOARD_COLLECTIONS.INBOX_DRAFTS,
    {
      workspaceId: context.actor.workspaceId,
      ...(inbox
        ? { filters: { [DASHBOARD_DRAFT_OPEN_FIELD]: inbox.id } }
        : { among: { state: Object.values(unsent) } }),
      search: q,
      without: DASHBOARD_BODY_FIELDS,
    },
    page,
  )
  return { ...found, data: found.data.map(draftSummaryOf) }
}

export const getDraft = async (context: DashboardContext, input: z.output<typeof byDraft>) =>
  draftShown(context, await draftNamed(context, input.id))

const filesStored = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
  files: readonly DashboardEmailFile[],
  held = 0,
): Promise<DashboardInboxFile[]> => {
  const { store, ports } = context
  const kept = await filesKept(store, ports, inbox, await filesGiven(ports, files, held))
  if (!kept) throw await limitRefusedNow(context, DASHBOARD_REFUSALS.STORAGE_FULL)
  return kept
}

const refuseMany = ({
  to,
  cc,
  bcc,
}: Pick<DashboardDraftFill, 'to' | 'cc' | 'bcc'>): void => {
  if (to.length + cc.length + bcc.length > DASHBOARD_RECIPIENTS_MAX) {
    throw refused(DASHBOARD_REFUSALS.EMAIL_RECIPIENTS_MANY)
  }
}

export const subjectFor = (
  kind: DashboardDraftKind,
  { subject }: Pick<DashboardInboxThreadRow, 'subject'>,
): string => {
  const titled = kind === DASHBOARD_DRAFT_KINDS.FORWARD ? forwardedSubject : repliedSubject
  return cutText(titled(subject), DASHBOARD_TEXT_MAX)
}

const filledFrom = (
  input: z.output<typeof draftCreateInput>,
  kind: DashboardDraftFill['kind'],
  inbox: DashboardInboxRow,
  answered: DashboardAnsweredEmail | null,
): Omit<DashboardDraftFill, 'files'> => {
  const replies = answered !== null && kind === DASHBOARD_DRAFT_KINDS.REPLY
  const reached: DashboardAnswerPeople | null = replies
    ? answerPeople(answered.link, inbox.address, input.replyAll ?? false)
    : null
  const [to = [], cc = [], bcc = []] = withoutRepeats(
    input.to === undefined ? (reached?.to ?? []) : manyOf(input.to),
    [...(reached?.cc ?? []), ...manyOf(input.cc)],
    manyOf(input.bcc),
  )
  return {
    kind,
    to,
    cc,
    bcc,
    subject: input.subject ?? (answered ? subjectFor(kind, answered.thread) : ''),
    html: input.html || null,
    text: input.text || null,
    withFiles: input.withFiles ?? true,
  }
}

const isBlank = ({
  to,
  cc,
  bcc,
  subject: title,
  html,
  text,
}: Omit<DashboardDraftFill, 'files'>): boolean =>
  to.length + cc.length + bcc.length === 0 && !title && !html?.trim() && !text?.trim()

const writtenBy = (
  input: z.output<typeof draftUpdateInput>,
): Partial<Omit<DashboardDraftFill, 'files' | 'kind'>> => ({
  ...(input.to === undefined ? {} : { to: manyOf(input.to) }),
  ...(input.cc === undefined ? {} : { cc: manyOf(input.cc) }),
  ...(input.bcc === undefined ? {} : { bcc: manyOf(input.bcc) }),
  ...(input.subject === undefined ? {} : { subject: input.subject }),
  ...(input.withFiles === undefined ? {} : { withFiles: input.withFiles }),
  ...(input.html === undefined && input.text === undefined
    ? {}
    : { html: input.html || null, text: input.text || null }),
})

export const draftLeftBlank = (
  draft: DashboardInboxDraftRow,
  input: z.output<typeof draftUpdateInput>,
): boolean =>
  isBlank({ ...draft, ...writtenBy(input) }) && (input.attachments ?? draft.files).length === 0

const draftStarted = async (
  context: DashboardContext,
  input: z.output<typeof draftCreateInput>,
): Promise<DashboardDraftOpened> => {
  const { NEW, REPLY } = DASHBOARD_DRAFT_KINDS
  const kind = input.kind ?? (input.email ? REPLY : NEW)
  if ((kind === NEW) === Boolean(input.email)) throw invalidBecause(DASHBOARD_DRAFT_WHERE)
  if (!input.inbox && !input.email) throw invalidBecause(DASHBOARD_DRAFT_WHERE)
  const [named, answered] = await Promise.all([
    input.inbox ? inboxNamed(context, input.inbox) : null,
    input.email ? answeredEmail(context, input.email) : null,
  ])
  const inbox = answered?.inbox ?? named
  if (!inbox) throw invalidBecause(DASHBOARD_DRAFT_WHERE)
  if (named && named.id !== inbox.id) {
    throw notFound(DASHBOARD_OBJECTS.THREAD_EMAIL, input.email ?? '')
  }
  const held = answered && kind === REPLY ? await unsentReplyTo(context.store, answered) : null
  if (held) return { draft: held, made: false }
  const fill = filledFrom(input, kind, inbox, answered)
  refuseMany(fill)
  if (kind === NEW && isBlank(fill) && !input.attachments?.length) {
    throw invalidBecause(DASHBOARD_DRAFT_EMPTY)
  }
  if ((answered?.thread.drafts ?? 0) >= DASHBOARD_THREAD_DRAFTS_MAX) {
    throw invalidBecause(DASHBOARD_DRAFTS_MANY)
  }
  const files = await filesStored(context, inbox, input.attachments ?? [])
  return draftAdded(tellerOf(context), inbox, answered, { ...fill, files }, authorOf(context))
}

const filesSwapped = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
  draft: DashboardInboxDraftRow,
  wanted: NonNullable<z.output<typeof draftUpdateInput>['attachments']>,
): Promise<DashboardInboxFile[]> => {
  const left = new Map(draft.files.map((file) => [file.id, file]))
  const heldOf = (id: string): DashboardInboxFile => {
    const file = left.get(id)
    if (!file) throw refused(DASHBOARD_REFUSALS.DRAFT_FILE)
    left.delete(id)
    return file
  }
  const places = wanted.map((file) => ('id' in file ? heldOf(file.id) : null))
  const added = await filesStored(
    context,
    inbox,
    wanted.flatMap((file) => ('id' in file ? [] : [file])),
    places.reduce((sum, file) => sum + (file?.size ?? 0), 0),
  )
  const waiting = added.values()
  return places.flatMap((held) => {
    const file = held ?? waiting.next().value
    return file ? [file] : []
  })
}

const draftRewritten = async (
  context: DashboardContext,
  input: z.output<typeof draftUpdateInput>,
): Promise<DashboardInboxDraftRow> => {
  const draft = await draftToChange(context, input.id)
  if (draft.state !== DASHBOARD_DRAFT_STATES.OPEN) throw refused(DASHBOARD_REFUSALS.DRAFT_SENT)
  refuseChanged(draft, input.updatedAt)
  const written = writtenBy(input)
  refuseMany({ ...draft, ...written })
  const inbox = await inboxOfDraft(context, draft)
  const files = input.attachments
    ? await filesSwapped(context, inbox, draft, input.attachments)
    : undefined
  const change = files ? { ...written, files } : written
  const { source } = authorOf(context)
  const exact = input.updatedAt !== undefined
  const known = new Set(draft.files.map(({ id }) => id))
  const added = (files ?? []).filter(({ id }) => !known.has(id))
  const teller = tellerOf(context)
  const changed = await draftEdited(teller, inbox, draft, change, source, exact)
  if (changed) return changed
  await strayFilesFreed(context, draft, added)
  throw await draftMissed(context.store, draft)
}

export const updateDraft = async (
  context: DashboardContext,
  input: z.output<typeof draftUpdateInput>,
) => draftShown(context, await draftRewritten(context, input))

export const draftOpened = async (
  context: DashboardContext,
  input: z.output<typeof draftCreateInput>,
  refills: boolean,
): Promise<DashboardDraftOpened> => {
  refuseSandbox(context)
  const { attachments } = input
  const guard = await idempotent<DashboardDraftReceipt>(context, DASHBOARD_DRAFT_KEY, input)
  if (guard.replayed) {
    const { id, made } = guard.replayed
    return { draft: await draftNamed(context, id), made }
  }
  try {
    const { draft, made } = await draftStarted(context, input)
    const filled =
      refills && !made && attachments
        ? await draftRewritten(context, { id: draft.id, attachments })
        : draft
    await guard.keep({ id: draft.id, made })
    return { draft: filled, made }
  } catch (cause) {
    await guard.drop()
    throw cause
  }
}

export const createDraft = async (
  context: DashboardContext,
  input: z.output<typeof draftCreateInput>,
) => draftShown(context, (await draftOpened(context, input, false)).draft)

export const removeDraftPreview = async (
  context: DashboardContext,
  input: z.output<typeof byDraft>,
): Promise<DashboardToolPreview> => {
  const draft = await draftNamed(context, input.id)
  return { pinned: {}, shown: mayReadMail(context) ? draftAbout(draft) : {} }
}

export const removeDraft = async (context: DashboardContext, input: z.output<typeof byDraft>) => {
  const draft = await draftToChange(context, input.id)
  const inbox = await inboxOfDraft(context, draft)
  if (!(await draftDropped(tellerOf(context), inbox, draft, authorOf(context).source))) {
    throw refused(DASHBOARD_REFUSALS.DRAFT_SENT)
  }
  return removedOf(DASHBOARD_OBJECTS.DRAFT, draft.id)
}

export const draftsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DRAFTS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create draft',
  description:
    'Writes an email for your team to look at before it is sent: a new one from an inbox, or an answer or a forward of an email in a thread. An email has one unsent reply at a time, so when somebody started it you get theirs back, unchanged.',
  ask: 'Draft an answer to the newest email of the thread thr_01.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DRAFTS },
  asTool: { brief: { attachments: DASHBOARD_TOOL_FILES } },
  input: draftCreateInput,
  output: draftView,
  sample: {
    inbox: 'inb_01',
    to: 'ada@example.com',
    subject: 'Your invoice for December',
    text: 'Hello Ada, the invoice for December is attached to your account.',
  },
  run: createDraft,
})

export const draftsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DRAFTS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List drafts',
  description: 'The drafts that were not sent yet, the one that changed last first.',
  ask: 'Which answers wait for somebody to send them?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_DRAFTS },
  input: draftListInput,
  output: listOf(draftSummary),
  sample: { inbox: 'inb_01' },
  run: listDrafts,
})

export const draftsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DRAFTS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve draft',
  description:
    'One draft with its text and its files. One that was sent is still there, and `sentId` names the email it became.',
  ask: 'What does the draft dft_01 say?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_DRAFT },
  input: byDraft,
  output: draftView,
  sample: { id: 'dft_01' },
  run: getDraft,
})

export const draftsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DRAFTS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update draft',
  description: 'Changes a draft that was not sent yet. What you leave out stays as it is.',
  ask: 'Change the draft dft_01 so that it says sorry first.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_DRAFT },
  asTool: { brief: { attachments: DASHBOARD_TOOL_FILES } },
  input: draftUpdateInput,
  output: draftView,
  sample: { id: 'dft_01', text: 'Sorry for the wait. Your refund is on its way.' },
  run: updateDraft,
})

export const draftsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DRAFTS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete draft',
  description: 'Deletes a draft that was not sent yet, with its files.',
  ask: 'Delete the draft dft_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_DRAFT },
  input: byDraft,
  output: removedView,
  sample: { id: 'dft_01' },
  asToolPreview: removeDraftPreview,
  run: removeDraft,
})
