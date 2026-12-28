import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_WRITING_EMAILS,
  DASHBOARD_WRITING_KINDS,
  DASHBOARD_WRITING_OUTCOMES,
  DASHBOARD_WRITING_PROMPT_MAX,
  DASHBOARD_WRITING_TEXT_MAX,
  DASHBOARD_WRITING_TOKENS,
  DASHBOARD_WRITING_WHERE,
  dashboardWritingSystem,
} from '#api/constants/dashboard-inbox-agent'
import { DASHBOARD_THREAD_ID_FIELD } from '#api/constants/dashboard-inboxes'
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
import { refused } from '#api/lib/dashboard/errors'
import { refuseSandbox } from '#api/lib/dashboard/inbound'
import { inboxNamed } from '#api/lib/dashboard/inbox-access'
import { inboxKey } from '#api/lib/dashboard/inbox-input'
import { cutText, oneLine } from '#api/lib/dashboard/mail-text'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf } from '#api/lib/dashboard/page'
import { dashboardId } from '#api/lib/dashboard/schemas'
import { answeredEmail } from '#api/lib/dashboard/thread-letters'
import { inboxSenderOf } from '#api/lib/dashboard/thread-people'
import { modelAsked, objectIn, threadShown } from '#api/lib/dashboard/writing'
import type { DashboardContext, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardAnsweredEmail,
  DashboardShownEmail,
} from '#api/types/interfaces/dashboard-inboxes'
import { z } from 'zod'

export const draftWriteInput = z
  .object({
    inbox: inboxKey
      .optional()
      .describe('The inbox a new email is sent from, by its id or its address.'),
    email: dashboardId
      .optional()
      .describe('The id of the email of a thread that it answers, in place of `inbox`.'),
    prompt: z
      .string()
      .trim()
      .min(1)
      .max(DASHBOARD_WRITING_PROMPT_MAX)
      .describe('What the email should say, in your own words, 2,000 characters at most.'),
    text: z
      .string()
      .max(DASHBOARD_WRITING_TEXT_MAX)
      .optional()
      .describe('What you have so far, to change or go on with. 10,000 characters at most.'),
  })
  .refine(({ inbox, email }) => Boolean(inbox) !== Boolean(email), DASHBOARD_WRITING_WHERE)

export const draftText = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DRAFT_TEXT),
  subject: z
    .string()
    .nullable()
    .describe('A subject line for a new email. `null` for an answer, which keeps the one of its thread.'),
  text: z.string().describe('The text of the email, as plain text.'),
})

const emailsShown = async (
  store: DashboardStore,
  { link }: DashboardAnsweredEmail,
): Promise<DashboardShownEmail[]> => {
  const known = await store.rows(DASHBOARD_COLLECTIONS.INBOX_EMAILS, {
    workspaceId: link.workspaceId,
    filters: { [DASHBOARD_THREAD_ID_FIELD]: link.threadId },
    limit: DASHBOARD_WRITING_EMAILS,
    offset: 0,
  })
  return threadShown(store, link, known)
}

const saidAt = (said: Record<string, unknown> | null, field: string): string => {
  const value = said?.[field]
  return typeof value === 'string' ? value.trim() : ''
}

export const writeDraft = async (
  context: DashboardContext,
  { inbox: key, email, prompt, text }: z.output<typeof draftWriteInput>,
): Promise<z.input<typeof draftText>> => {
  refuseSandbox(context)
  const { store, ports } = context
  const answered = email ? await answeredEmail(context, email) : null
  const inbox = answered?.inbox ?? (await inboxNamed(context, key ?? ''))
  const { FAILED, OFF, SPENT } = DASHBOARD_WRITING_OUTCOMES
  const { outcome, said } = await modelAsked(store, ports, {
    workspaceId: inbox.workspaceId,
    kind: DASHBOARD_WRITING_KINDS.INBOX_WRITING,
    tokens: DASHBOARD_WRITING_TOKENS,
    system: dashboardWritingSystem(inboxSenderOf(inbox), inbox.agent, answered !== null),
    data: {
      now: isoOf(ports.now()),
      request: prompt,
      ...(text?.trim() ? { written: text } : {}),
      ...(answered ? { thread: await emailsShown(store, answered) } : {}),
    },
  })
  if (outcome === OFF) throw refused(DASHBOARD_REFUSALS.WRITING_OFF)
  if (outcome === SPENT) throw refused(DASHBOARD_REFUSALS.WRITING_LIMIT)
  const read = objectIn(said)
  const plain = read || said.includes('{') ? '' : said.trim()
  const written = cutText(saidAt(read, 'text') || plain, DASHBOARD_WRITING_TEXT_MAX)
  if (outcome === FAILED || !written) throw refused(DASHBOARD_REFUSALS.WRITING_FAILED)
  const subject = cutText(oneLine(saidAt(read, 'subject')), DASHBOARD_TEXT_MAX)
  return {
    object: DASHBOARD_OBJECTS.DRAFT_TEXT,
    subject: answered ? null : subject || null,
    text: written,
  }
}

export const draftsWrite = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DRAFTS,
  call: DASHBOARD_CALLS.WRITE,
  title: 'Write draft text',
  description:
    'Has a model write the text of an email from what you ask for, in the tone of the inbox. For an answer it reads the thread first. Nothing is saved and nothing is sent: put the text into a draft yourself.',
  ask: 'Write a short answer that says the refund is on its way.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DRAFTS_WRITE },
  input: draftWriteInput,
  output: draftText,
  sample: { email: 'in_01', prompt: 'Say the refund is on its way and takes three days.' },
  run: writeDraft,
})
