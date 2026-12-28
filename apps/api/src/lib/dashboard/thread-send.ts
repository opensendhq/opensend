import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_FORWARD_KEY,
  DASHBOARD_LETTER_KEY_JOIN,
  DASHBOARD_REPLY_KEY,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_TOOL_FILES } from '#api/constants/dashboard-surfaces'
import { manyOf } from '#api/lib/dashboard/draft-lookups'
import { attachmentsInput, idempotencyKey } from '#api/lib/dashboard/email-input'
import { refused } from '#api/lib/dashboard/errors'
import { threadNamed } from '#api/lib/dashboard/inbox-access'
import { filesGiven } from '#api/lib/dashboard/inbox-files'
import { threadEmailSummary } from '#api/lib/dashboard/inbox-views'
import { letterFields, letterPeople, letterSubject } from '#api/lib/dashboard/letter-input'
import { cutText, forwardedSubject, repliedSubject } from '#api/lib/dashboard/mail-text'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardId } from '#api/lib/dashboard/schemas'
import {
  emailInThread,
  forwardParts,
  letterSent,
  onceSent,
  threadHeadersOf,
} from '#api/lib/dashboard/thread-letters'
import { answerPeople } from '#api/lib/dashboard/thread-people'
import { byThread } from '#api/lib/dashboard/threads'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { z } from 'zod'

const answeredId = dashboardId
  .optional()
  .describe(
    'The id of the email of the thread it is about. Without it, the newest one you received, or the newest one while you received none.',
  )

const sendKey = idempotencyKey.describe(
  'A key of your own. A repeat with the same key within a day answers with the first result and sends nothing.',
)

const filesField = attachmentsInput
  .optional()
  .describe('Files to attach. Up to 10, and 10 MB together.')

export const threadReplyInput = byThread.extend({
  email: answeredId,
  replyAll: z
    .boolean()
    .optional()
    .describe('Answers everyone on the email, not only who wrote it.'),
  ...letterFields,
  subject: letterSubject
    .optional()
    .describe('The subject line. Without it, the one of the thread after `Re:`.'),
  attachments: filesField,
  idempotencyKey: sendKey,
})

export const threadForwardInput = byThread.extend({
  email: answeredId,
  to: letterPeople.describe('Who it goes to: one address, or a list.'),
  ...letterFields,
  subject: letterSubject
    .optional()
    .describe('The subject line. Without it, the one of the thread after `Fwd:`.'),
  withFiles: z
    .boolean()
    .default(true)
    .describe('Whether the files of the email go along. They do unless you say `false`.'),
  attachments: filesField,
  idempotencyKey: sendKey,
})

export const keyFor = (kind: string, id: string, key: string | null): string | null =>
  key ? [kind, id, key].join(DASHBOARD_LETTER_KEY_JOIN) : null

export const replyThread = async (
  context: DashboardContext,
  input: z.output<typeof threadReplyInput>,
) =>
  onceSent(context, DASHBOARD_REPLY_KEY, input, async (key) => {
    if (!input.html?.trim() && !input.text?.trim()) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_BODY)
    const held = await threadNamed(context, input.id)
    const { inbox, thread, link } = await emailInThread(context, held, input.email)
    const people = answerPeople(link, inbox.address, input.replyAll ?? false)
    const read = await filesGiven(context.ports, input.attachments ?? [])
    return letterSent(context, inbox, {
      threadId: thread.id,
      to: people.to,
      cc: [...people.cc, ...manyOf(input.cc)],
      bcc: manyOf(input.bcc),
      subject: input.subject ?? cutText(repliedSubject(thread.subject), DASHBOARD_TEXT_MAX),
      html: input.html ?? null,
      text: input.text ?? null,
      headers: { ...input.headers, ...threadHeadersOf(inbox, thread.id, link) },
      files: read.map((file) => ({ read: file, kept: null })),
      key: keyFor(DASHBOARD_REPLY_KEY, link.id, key),
      emailId: null,
    })
  })

export const forwardThread = async (
  context: DashboardContext,
  input: z.output<typeof threadForwardInput>,
) => {
  return onceSent(context, DASHBOARD_FORWARD_KEY, input, async (key) => {
    const held = await threadNamed(context, input.id)
    const { inbox, thread, link } = await emailInThread(context, held, input.email)
    const note = { html: input.html ?? null, text: input.text ?? null }
    const { html, text, files } = await forwardParts(context, link, note, input.withFiles)
    const weight = files.reduce((sum, { read }) => sum + read.bytes.byteLength, 0)
    const added = await filesGiven(context.ports, input.attachments ?? [], weight)
    return letterSent(context, inbox, {
      threadId: thread.id,
      to: manyOf(input.to),
      cc: manyOf(input.cc),
      bcc: manyOf(input.bcc),
      subject: input.subject ?? cutText(forwardedSubject(thread.subject), DASHBOARD_TEXT_MAX),
      html,
      text,
      headers: { ...input.headers, ...threadHeadersOf(inbox, thread.id, link) },
      files: [...files, ...added.map((file) => ({ read: file, kept: null }))],
      key: keyFor(DASHBOARD_FORWARD_KEY, link.id, key),
      emailId: null,
    })
  })
}

export const threadsReply = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.THREADS,
  call: DASHBOARD_CALLS.REPLY,
  title: 'Reply in a thread',
  description:
    'Answers an email from the address of its inbox and keeps the answer in the thread. It goes to who wrote it, or to the address they asked for answers at. To let somebody read it first, make a draft instead.',
  ask: 'Reply in the thread thr_01 that the refund is on its way.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_THREAD_REPLY },
  asTool: { brief: { attachments: DASHBOARD_TOOL_FILES }, hidden: ['headers'] },
  input: threadReplyInput,
  output: threadEmailSummary,
  sample: { id: 'thr_01', text: 'Thank you for writing. The refund is on its way.' },
  run: replyThread,
})

export const threadsForward = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.THREADS,
  call: DASHBOARD_CALLS.FORWARD,
  title: 'Forward an email of a thread',
  description:
    'Sends an email of a thread on to somebody else from the address of its inbox, under what you write, with its files. The forward stays in the thread, and so does an answer to it. It passes on what the email says, so it needs `emails:read` too.',
  ask: 'Forward the newest email of the thread thr_01 to linus@example.org.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  alsoNeeds: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_THREAD_FORWARD },
  asTool: { brief: { attachments: DASHBOARD_TOOL_FILES }, hidden: ['headers'] },
  input: threadForwardInput,
  output: threadEmailSummary,
  sample: { id: 'thr_01', to: 'linus@example.org', text: 'Can you look at this one?' },
  run: forwardThread,
})
