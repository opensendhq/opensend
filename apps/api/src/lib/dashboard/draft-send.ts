import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_DRAFT_KEY,
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_DRAFT_SEND_KEY,
  DASHBOARD_DRAFT_STATES,
  DASHBOARD_LETTER_KEY_JOIN,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { begun } from '#api/lib/dashboard/ask-once'
import {
  draftGone,
  draftMissed,
  draftStuck,
  strayFilesFreed,
} from '#api/lib/dashboard/draft-rows'
import {
  byDraft,
  draftKey,
  draftNamed,
  draftVersion,
  inboxOfDraft,
  refuseChanged,
  subjectFor,
} from '#api/lib/dashboard/drafts'
import { refused } from '#api/lib/dashboard/errors'
import { refuseSandbox } from '#api/lib/dashboard/inbound'
import { refuseUnlessReading } from '#api/lib/dashboard/inbox-access'
import { draftTold } from '#api/lib/dashboard/inbox-events'
import { filesRead } from '#api/lib/dashboard/inbox-files'
import { authorOf, threadAt, threadIdFrom } from '#api/lib/dashboard/inbox-rows'
import { threadEmailSummary } from '#api/lib/dashboard/inbox-views'
import { letterHeaders } from '#api/lib/dashboard/letter-input'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf } from '#api/lib/dashboard/page'
import { retried } from '#api/lib/dashboard/retried'
import { refuseOtherDomain } from '#api/lib/dashboard/sender'
import { tellerOf } from '#api/lib/dashboard/teller'
import {
  forwardParts,
  letterSent,
  onceSent,
  reachedBy,
  threadHeadersOf,
} from '#api/lib/dashboard/thread-letters'
import {
  bodyShown,
  filesShown,
  forwardedShown,
  letterShown,
  mayReadMail,
} from '#api/lib/dashboard/tool-preview'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardDraftAnchor,
  DashboardDraftReady,
  DashboardInboxDraftRow,
  DashboardInboxJoined,
  DashboardInboxLetter,
  DashboardInboxRow,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardToolPreview } from '#api/types/interfaces/dashboard-surfaces'
import type { z } from 'zod'

export const draftSendInput = byDraft.extend({
  headers: letterHeaders
    .optional()
    .describe(
      'Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread.',
    ),
  updatedAt: draftVersion,
  idempotencyKey: draftKey,
})

const draftReopened = (
  context: DashboardContext,
  claimed: DashboardInboxDraftRow,
): Promise<void> =>
  afterwards(undefined, 'draft_reopened', async () => {
    const { store, ports } = context
    const { workspaceId, id, updatedAt } = claimed
    const reopened = await retried(ports, () =>
      store.amend(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, workspaceId, id, {
        at: Math.max(ports.now(), updatedAt + 1),
        when: { state: DASHBOARD_DRAFT_STATES.SENDING, updatedAt },
        set: { state: DASHBOARD_DRAFT_STATES.OPEN },
      }),
    )
    if (!reopened) await strayFilesFreed(context, claimed, claimed.files)
  })

const draftClaimed = async (
  context: DashboardContext,
  draft: DashboardInboxDraftRow,
): Promise<DashboardInboxDraftRow> => {
  const { store, ports } = context
  const now = ports.now()
  const at = Math.max(now, draft.updatedAt + 1)
  const free = draft.state === DASHBOARD_DRAFT_STATES.OPEN || draftStuck(draft, now)
  const claim = {
    at,
    when: { state: draft.state, updatedAt: draft.updatedAt },
    set: { state: DASHBOARD_DRAFT_STATES.SENDING },
  }
  const claimed = free
    ? await store
        .amend(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, draft.workspaceId, draft.id, claim)
        .catch(async (cause: unknown) => {
          await draftReopened(context, { ...draft, updatedAt: at })
          throw cause
        })
    : null
  if (!claimed) throw await draftMissed(store, draft)
  return claimed
}

const anchorOf = async (
  { store }: DashboardContext,
  { workspaceId, threadId, emailId, kind }: DashboardInboxDraftRow,
): Promise<DashboardDraftAnchor | null> => {
  if (!threadId) return null
  const [thread, answered] = await Promise.all([
    threadAt(store, workspaceId, threadId),
    emailId ? store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, workspaceId, emailId) : null,
  ])
  if (kind === DASHBOARD_DRAFT_KINDS.FORWARD && !answered) {
    throw refused(DASHBOARD_REFUSALS.FORWARD_BODY)
  }
  if (!thread) return null
  const link =
    answered ??
    (await store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, workspaceId, thread.lastEmailId))
  return { thread, link }
}

const subjectOf = (draft: DashboardInboxDraftRow, anchor: DashboardDraftAnchor | null): string => {
  const subject = draft.subject || (anchor ? subjectFor(draft.kind, anchor.thread) : '')
  if (!subject) throw refused(DASHBOARD_REFUSALS.DRAFT_INCOMPLETE)
  return subject
}

const letterOf = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
  draft: DashboardInboxDraftRow,
  headers: Record<string, string>,
): Promise<DashboardInboxLetter> => {
  const { ports } = context
  const anchor = await anchorOf(context, draft)
  const subject = subjectOf(draft, anchor)
  const own = await filesRead(ports, draft.files)
  if (!own) throw refused(DASHBOARD_REFUSALS.DRAFT_FILE)
  const files = own.map((read, index) => ({ read, kept: draft.files[index] ?? null }))
  const written = { html: draft.html, text: draft.text }
  const parts =
    anchor?.link && draft.kind === DASHBOARD_DRAFT_KINDS.FORWARD
      ? await forwardParts(context, anchor.link, written, draft.withFiles)
      : { ...written, files: [] }
  const threadId = anchor?.thread.id ?? threadIdFrom(draft.id)
  const content = await ports.hash(
    JSON.stringify([
      draft.to,
      draft.cc,
      draft.bcc,
      draft.subject,
      draft.html,
      draft.text,
      draft.files.map(({ id }) => id),
      draft.withFiles,
      headers,
    ]),
  )
  return {
    ...parts,
    threadId,
    to: draft.to,
    cc: draft.cc,
    bcc: draft.bcc,
    subject,
    headers: { ...headers, ...threadHeadersOf(inbox, threadId, anchor?.link ?? null) },
    files: [...parts.files, ...files],
    key: null,
    emailId: await ports.idFor(
      DASHBOARD_ID_PREFIXES.EMAIL,
      [DASHBOARD_DRAFT_KEY, draft.id, content].join(DASHBOARD_LETTER_KEY_JOIN),
    ),
  }
}

const draftSettled = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
  draft: DashboardInboxDraftRow,
  joined: DashboardInboxJoined,
): Promise<void> => {
  const { store, ports } = context
  const teller = tellerOf(context)
  const now = ports.now()
  const sent = await retried(ports, () =>
    store.amend(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, draft.workspaceId, draft.id, {
      at: Math.max(now, draft.updatedAt + 1),
      set: {
        state: DASHBOARD_DRAFT_STATES.SENT,
        openIn: null,
        threadId: joined.thread.id,
        sentAt: now,
        sentId: joined.link.id,
        html: null,
        text: null,
      },
    }),
  )
  const thread = (await draftGone(teller, draft)) ?? joined.thread
  if (!sent) return
  await draftTold(
    teller,
    DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_SENT,
    inbox,
    sent,
    thread,
    authorOf(context).source,
    { ...joined, thread },
  )
}

const draftReady = async (
  context: DashboardContext,
  input: z.output<typeof draftSendInput>,
): Promise<DashboardDraftReady> => {
  const draft = await draftNamed(context, input.id)
  const forwards = draft.kind === DASHBOARD_DRAFT_KINDS.FORWARD
  if (forwards) refuseUnlessReading(context)
  const reading = begun(inboxOfDraft(context, draft))
  await refuseOtherDomain(context, async () => (await reading).domain)
  const inbox = await reading
  if (draft.state === DASHBOARD_DRAFT_STATES.SENT) throw refused(DASHBOARD_REFUSALS.DRAFT_SENT)
  refuseChanged(draft, input.updatedAt)
  const written = Boolean(draft.html?.trim() || draft.text?.trim())
  const titled = Boolean(draft.subject || draft.emailId)
  if (draft.to.length === 0 || !titled || !(written || forwards)) {
    throw refused(DASHBOARD_REFUSALS.DRAFT_INCOMPLETE)
  }
  return { inbox, draft, forwards }
}

export const draftSendPreview = async (
  context: DashboardContext,
  input: z.output<typeof draftSendInput>,
): Promise<DashboardToolPreview> => {
  const { inbox, draft, forwards } = await draftReady(context, input)
  const anchor = await anchorOf(context, draft)
  const letter = reachedBy({ ...draft, subject: subjectOf(draft, anchor) })
  const link = forwards ? anchor?.link : null
  return {
    pinned: { updatedAt: isoOf(draft.createdAt) },
    shown: {
      ...letterShown(inbox, letter),
      ...(mayReadMail(context)
        ? {
            text: bodyShown(draft),
            ...(link ? forwardedShown(link) : {}),
            ...filesShown([...(link && draft.withFiles ? link.files : []), ...draft.files]),
          }
        : {}),
    },
  }
}

export const sendDraft = async (
  context: DashboardContext,
  input: z.output<typeof draftSendInput>,
) => {
  refuseSandbox(context)
  return onceSent(context, { name: DASHBOARD_DRAFT_SEND_KEY, input }, async () => {
    const { inbox, draft, forwards } = await draftReady(context, input)
    const claimed = await draftClaimed(context, draft)
    const joined = await letterOf(context, inbox, claimed, input.headers ?? {})
      .then((letter) => letterSent(context, inbox, letter))
      .catch(async (cause: unknown) => {
        await draftReopened(context, claimed)
        throw cause
      })
    await afterwards(undefined, 'draft_settled', () =>
      draftSettled(context, inbox, claimed, joined),
    )
    return { joined, forwards }
  })
}

export const draftsSend = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DRAFTS,
  call: DASHBOARD_CALLS.SEND,
  title: 'Send draft',
  description:
    'Sends a draft from the address of its inbox. It needs an address to go to and a text, and a new email needs a subject. A reply or a forward without one gets the subject of its thread. A forward takes the email it is about along, with its files unless `withFiles` is `false`, and needs `emails:read` too.',
  ask: 'Send the draft dft_01.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DRAFT_SEND },
  asTool: { hidden: ['headers'] },
  input: draftSendInput,
  output: threadEmailSummary,
  sample: { id: 'dft_01' },
  asToolPreview: draftSendPreview,
  run: sendDraft,
})
