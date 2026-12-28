import {
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FLAGS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_SOURCES,
  DASHBOARD_INBOX_TONES,
  DASHBOARD_TRASH_DAYS,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_OBJECTS,
} from '#api/constants/dashboard-sets'
import { emailRead } from '#api/lib/dashboard/inbox-rows'
import { isoOf, isoOrNull } from '#api/lib/dashboard/page'
import { dashboardTime, senderCheckField } from '#api/lib/dashboard/schemas'
import type { DashboardMemberRow } from '#api/types/interfaces/dashboard'
import type { DashboardInboundDownloadLink } from '#api/types/interfaces/dashboard-inbound'
import type {
  DashboardInboxDraftRow,
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardInboxLabel,
  DashboardInboxNoteRow,
  DashboardInboxRow,
  DashboardInboxShown,
  DashboardInboxThreadRow,
  DashboardThreadBody,
  DashboardThreadFileMeta,
} from '#api/types/interfaces/dashboard-inboxes'
import { z } from 'zod'

export const threadLabelView = z.object({
  id: z.string().describe('The id of the label.'),
  name: z.string().describe('The name of the label.'),
  color: z.string().describe('Its colour, as a hex colour such as `#2563EB`.'),
})

export const inboxLabelView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.INBOX_LABEL),
  ...threadLabelView.shape,
  createdAt: dashboardTime.describe('When the label was made.'),
})

export const inboxAgentView = z.object({
  instructions: z
    .string()
    .nullable()
    .describe('What the agent was told about handling the mail of this inbox, or `null`.'),
  tone: z
    .nativeEnum({ ...DASHBOARD_INBOX_TONES })
    .nullable()
    .describe('How its drafts sound, or `null` when that is left to it.'),
  actions: z
    .array(z.nativeEnum({ ...DASHBOARD_INBOX_ACTIONS }))
    .describe('What it may do. It works once it has instructions and at least one action.'),
  pausedUntil: dashboardTime
    .nullable()
    .describe(
      'When it goes on, once it has looked at all the emails it may in a day for this workspace. `null` while it can work.',
    ),
})

export const inboxSummary = z.object({
  object: z.literal(DASHBOARD_OBJECTS.INBOX),
  id: z.string().describe('The id of the inbox.'),
  address: z.string().describe('The address it receives at and answers from.'),
  name: z.string().describe('What your team calls it. The address, until you name it.'),
  fromName: z
    .string()
    .nullable()
    .describe('The name readers see beside the address on mail from it, or `null`.'),
  unread: z.number().int().nonnegative().describe('How many threads of its Inbox folder are unread.'),
  lastReceivedAt: dashboardTime
    .nullable()
    .describe('When mail that is not spam last arrived, or `null` if none has.'),
  createdAt: dashboardTime.describe('When the inbox was made.'),
  updatedAt: dashboardTime.describe('When its settings, its labels or its agent last changed.'),
})

export const inboxView = inboxSummary.extend({
  domainId: z
    .string()
    .nullable()
    .describe('The id of the domain its address is on, or `null` once that domain is gone.'),
  receiving: z
    .boolean()
    .describe(
      'Whether its mail arrives here. The MX record of its domain decides, or, with forwarding, the first email that came through.',
    ),
  receivingAddress: z
    .string()
    .nullable()
    .describe('The address to forward your mail to while forwarding is on, or `null`.'),
  blocked: z
    .array(z.string())
    .describe('The senders whose new mail goes to Spam: addresses, and domains as `@example.com`.'),
  drafts: z.number().int().nonnegative().describe('How many drafts wait to be sent.'),
  labels: z.array(inboxLabelView).describe('The labels its threads can have, oldest first.'),
  agent: inboxAgentView.describe('The agent of the inbox, which sorts new mail and drafts answers.'),
})

export const threadAssigneeView = z.object({
  id: z.string().describe('The id of the member.'),
  name: z.string().describe('Their name.'),
  email: z.string().describe('Their address.'),
})

export const threadSummary = z.object({
  object: z.literal(DASHBOARD_OBJECTS.THREAD),
  id: z.string().describe('The id of the thread.'),
  inboxId: z.string().describe('The id of the inbox it is in.'),
  subject: z.string().describe('The subject of its first email.'),
  folder: z
    .nativeEnum({ ...DASHBOARD_INBOX_FOLDERS })
    .describe('Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`.'),
  read: z.boolean().describe('Whether every email in it was read.'),
  labels: z.array(threadLabelView).describe('The labels it has.'),
  assignee: threadAssigneeView
    .nullable()
    .describe('The member who takes care of it, or `null`.'),
  from: z.string().describe('Who sent its newest email, with their name when they gave one.'),
  to: z.array(z.string()).describe('Who its newest email was sent to.'),
  cc: z.array(z.string()).describe('Who got a copy of its newest email.'),
  bcc: z.array(z.string()).describe('Who got a hidden copy of its newest email, if you sent it.'),
  people: z
    .array(z.string())
    .describe('Everyone who wrote or was written to in it, apart from the inbox itself.'),
  snippet: z.string().describe('How its newest email begins.'),
  emails: z.number().int().nonnegative().describe('How many emails it holds.'),
  drafts: z.number().int().nonnegative().describe('How many drafts wait in it.'),
  hasAttachments: z.boolean().describe('Whether its newest email has files.'),
  deletesAt: dashboardTime
    .nullable()
    .describe(
      `When it is deleted for good, ${DASHBOARD_TRASH_DAYS} days after it went to the trash. \`null\` anywhere else.`,
    ),
  createdAt: dashboardTime.describe('When its first email was sent or arrived.'),
  activeAt: dashboardTime.describe('When its newest email was sent or arrived.'),
})

export const threadFoundView = threadSummary.extend({
  matchedEmailId: z
    .string()
    .nullable()
    .describe(
      'The id of the newest email in it that your search matches. `null` when you did not search its emails.',
    ),
})

export const threadNoteView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.NOTE),
  id: z.string().describe('The id of the note.'),
  threadId: z.string().describe('The id of the thread it is on.'),
  text: z.string().describe('What it says.'),
  author: z.string().describe('Who wrote it: a member, or the API key that did.'),
  createdAt: dashboardTime.describe('When it was written.'),
})

export const threadFileSummary = z.object({
  id: z.string().describe('The id of the file.'),
  filename: z.string().describe('The name of the file.'),
  mimeType: z.string().nullable().describe('Its media type, or `null` when it is not known.'),
  size: z.number().int().nonnegative().nullable().describe('Its size in bytes, or `null`.'),
  contentId: z
    .string()
    .nullable()
    .describe('The id the HTML names it by as `cid:`, or `null` when it is not shown in place.'),
})

export const threadFileView = threadFileSummary.extend({
  downloadUrl: z
    .string()
    .nullable()
    .describe('A link that answers the file with no key, for an hour. `null` when it is not kept.'),
  inlineUrl: z
    .string()
    .nullable()
    .describe('A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise.'),
  reason: z
    .string()
    .nullable()
    .describe('Why a file that arrived is not kept, in words, such as a virus. `null` otherwise.'),
})

export const threadEmailSummary = z.object({
  object: z.literal(DASHBOARD_OBJECTS.THREAD_EMAIL),
  id: z
    .string()
    .describe('The id of the email, which `inbound.get` or `emails.get` also answers to.'),
  threadId: z.string().describe('The id of the thread it is in.'),
  direction: z
    .nativeEnum({ ...DASHBOARD_INBOX_DIRECTIONS })
    .describe('`inbound` for mail that arrived, `outbound` for mail sent from the inbox.'),
  from: z.string().describe('Who sent it, with their name when they gave one.'),
  to: z.array(z.string()).describe('Who it was sent to.'),
  cc: z.array(z.string()).describe('Who got a copy.'),
  bcc: z.array(z.string()).describe('Who got a hidden copy. Always empty for mail that arrived.'),
  replyTo: z.array(z.string()).describe('Where answers to it go, when it says so.'),
  senderCheck: senderCheckField,
  newcomer: z
    .boolean()
    .describe(
      'Whether it joined a thread its sender was not part of before. Anybody who got an email of a thread can write into it.',
    ),
  subject: z.string().describe('Its subject line.'),
  messageId: z
    .string()
    .nullable()
    .describe('Its `Message-ID` header, or `null` for sent mail whose header is not known.'),
  read: z.boolean().describe('Whether it was read. Mail you send is.'),
  source: z
    .nativeEnum({ ...DASHBOARD_INBOX_SOURCES })
    .describe(
      'What put it here: `system` for mail that arrived, `dashboard` or `api` for mail a person or a program sent.',
    ),
  author: z
    .string()
    .nullable()
    .describe('Who sent it from the inbox: a member, or an API key. `null` for mail that arrived.'),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .describe('`live`, or `test` for one that went only to test addresses and so reached nobody.'),
  attachments: z.array(threadFileSummary).describe('Its files.'),
  createdAt: dashboardTime.describe('When it was sent or arrived.'),
})

export const threadEmailView = threadEmailSummary.extend({
  text: z.string().nullable().describe('Its text, or `null`.'),
  html: z.string().nullable().describe('Its HTML, or `null`.'),
  bodyReason: z
    .string()
    .nullable()
    .describe('Why there is neither text nor HTML here, in words, or `null`.'),
  status: z
    .nativeEnum({ ...DASHBOARD_EMAIL_STATUSES })
    .nullable()
    .describe('How far an email you sent has got, such as `delivered`. `null` for mail that arrived.'),
  attachments: z.array(threadFileView).describe('Its files, each with a link when it is kept.'),
})

export const draftSummary = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DRAFT),
  id: z.string().describe('The id of the draft.'),
  inboxId: z.string().describe('The id of the inbox it is sent from.'),
  threadId: z
    .string()
    .nullable()
    .describe('The id of the thread it answers or forwards, or `null` when it starts a new one.'),
  emailId: z
    .string()
    .nullable()
    .describe('The id of the email it answers or forwards, or `null`.'),
  kind: z
    .nativeEnum({ ...DASHBOARD_DRAFT_KINDS })
    .describe('`new` for an email of its own, `reply` or `forward` for one in a thread.'),
  to: z.array(z.string()).describe('Who it goes to. Empty until you say.'),
  cc: z.array(z.string()).describe('Who gets a copy.'),
  bcc: z.array(z.string()).describe('Who gets a hidden copy.'),
  subject: z.string().describe('Its subject line. Empty until you write one.'),
  snippet: z.string().describe('How it begins.'),
  source: z
    .nativeEnum({ ...DASHBOARD_INBOX_SOURCES })
    .describe('What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`.'),
  author: z.string().nullable().describe('Who wrote it, or `null` for the agent.'),
  sentId: z
    .string()
    .nullable()
    .describe('The id of the email it became, or `null` while it is not sent.'),
  attachments: z.array(threadFileSummary).describe('The files it carries.'),
  withFiles: z
    .boolean()
    .nullable()
    .describe(
      'Whether the files of the email it forwards go along. `null` for anything but a forward.',
    ),
  createdAt: dashboardTime.describe('When it was started.'),
  updatedAt: dashboardTime.describe('When it last changed.'),
})

export const draftView = draftSummary.extend({
  text: z.string().nullable().describe('Its text, or `null`.'),
  html: z.string().nullable().describe('Its HTML, or `null`.'),
  attachments: z
    .array(threadFileView)
    .describe('The files it carries, each with a link when it is kept.'),
})

export const threadView = threadSummary.extend({
  notes: z
    .array(threadNoteView)
    .describe('What your team wrote on it for each other, oldest first. No reader ever sees it.'),
  openDrafts: z.array(draftView).describe('Up to ten drafts that wait in it, newest first. `drafts` counts all of them.'),
})

export const inboxLabelOf = (label: DashboardInboxLabel): z.input<typeof inboxLabelView> => ({
  object: DASHBOARD_OBJECTS.INBOX_LABEL,
  id: label.id,
  name: label.name,
  color: label.color,
  createdAt: isoOf(label.createdAt),
})

export const inboxSummaryOf = (
  row: DashboardInboxRow,
  unread: number,
): z.input<typeof inboxSummary> => ({
  object: DASHBOARD_OBJECTS.INBOX,
  id: row.id,
  address: row.address,
  name: row.name,
  fromName: row.fromName,
  unread,
  lastReceivedAt: isoOrNull(row.lastReceivedAt),
  createdAt: isoOf(row.createdAt),
  updatedAt: isoOf(row.editedAt),
})

export const inboxViewOf = (
  row: DashboardInboxRow,
  { unread, drafts, domainId, receiving, agentPausedUntil }: DashboardInboxShown,
): z.input<typeof inboxView> => ({
  ...inboxSummaryOf(row, unread),
  domainId,
  receiving,
  receivingAddress: row.receivingAddress,
  blocked: row.blocked,
  drafts,
  labels: row.labels.map(inboxLabelOf),
  agent: { ...row.agent, pausedUntil: isoOrNull(agentPausedUntil) },
})

export const threadLabelsOf = (
  ids: readonly string[],
  labels: readonly DashboardInboxLabel[],
): z.input<typeof threadLabelView>[] =>
  labels.flatMap(({ id, name, color }) => (ids.includes(id) ? [{ id, name, color }] : []))

export const threadSummaryOf = (
  row: DashboardInboxThreadRow,
  labels: readonly DashboardInboxLabel[],
  assignee: DashboardMemberRow | null,
): z.input<typeof threadSummary> => ({
  object: DASHBOARD_OBJECTS.THREAD,
  id: row.id,
  inboxId: row.inboxId,
  subject: row.subject,
  folder: row.folder,
  read: row.read === DASHBOARD_INBOX_FLAGS.YES,
  labels: threadLabelsOf(row.labelIds, labels),
  assignee: assignee ? { id: assignee.id, name: assignee.name, email: assignee.email } : null,
  from: row.from,
  to: row.to,
  cc: row.cc,
  bcc: row.bcc,
  people: row.people,
  snippet: row.snippet,
  emails: row.emails,
  drafts: Math.max(0, row.drafts),
  hasAttachments: row.filed === DASHBOARD_INBOX_FLAGS.YES,
  deletesAt: isoOrNull(row.dueAt),
  createdAt: isoOf(row.startedAt),
  activeAt: isoOf(row.createdAt),
})

export const threadNoteOf = (row: DashboardInboxNoteRow): z.input<typeof threadNoteView> => ({
  object: DASHBOARD_OBJECTS.NOTE,
  id: row.id,
  threadId: row.threadId,
  text: row.text,
  author: row.author,
  createdAt: isoOf(row.createdAt),
})

export const threadFileOf = (file: DashboardInboxFile): DashboardThreadFileMeta => ({
  id: file.id,
  filename: file.filename,
  mimeType: file.contentType,
  size: file.size,
  contentId: file.contentId,
})

export const threadEmailSummaryOf = (
  row: DashboardInboxEmailRow,
  thread: DashboardInboxThreadRow,
): z.input<typeof threadEmailSummary> => ({
  object: DASHBOARD_OBJECTS.THREAD_EMAIL,
  id: row.id,
  threadId: row.threadId,
  direction: row.direction,
  from: row.from,
  to: row.to,
  cc: row.cc,
  bcc: row.bcc,
  replyTo: row.replyTo,
  senderCheck: row.senderCheck,
  newcomer: row.newcomer,
  subject: row.subject,
  messageId: row.messageId,
  read: emailRead(thread, row),
  source: row.source,
  author: row.author,
  mode: row.mode,
  attachments: row.files.map(threadFileOf),
  createdAt: isoOf(row.createdAt),
})

export const threadEmailViewOf = (
  row: DashboardInboxEmailRow,
  thread: DashboardInboxThreadRow,
  body: DashboardThreadBody,
): z.input<typeof threadEmailView> => ({
  ...threadEmailSummaryOf(row, thread),
  text: body.text,
  html: body.html,
  bodyReason: body.reason,
  status: body.status,
  attachments: body.files,
})

export const draftFileOf = (
  file: DashboardInboxFile,
  link: DashboardInboundDownloadLink | undefined,
): z.input<typeof threadFileView> => ({
  ...threadFileOf(file),
  downloadUrl: link?.url ?? null,
  inlineUrl: link?.inlineUrl ?? null,
  reason: null,
})

export const draftSummaryOf = (
  row: DashboardInboxDraftRow,
): z.input<typeof draftSummary> => ({
  object: DASHBOARD_OBJECTS.DRAFT,
  id: row.id,
  inboxId: row.inboxId,
  threadId: row.threadId,
  emailId: row.emailId,
  kind: row.kind,
  to: row.to,
  cc: row.cc,
  bcc: row.bcc,
  subject: row.subject,
  snippet: row.snippet,
  source: row.source,
  author: row.author,
  sentId: row.sentId,
  attachments: row.files.map(threadFileOf),
  withFiles: row.kind === DASHBOARD_DRAFT_KINDS.FORWARD ? row.withFiles : null,
  createdAt: isoOf(row.startedAt),
  updatedAt: isoOf(row.createdAt),
})

export const draftViewOf = (
  row: DashboardInboxDraftRow,
  links: ReadonlyMap<string, DashboardInboundDownloadLink>,
): z.input<typeof draftView> => ({
  ...draftSummaryOf(row),
  text: row.text,
  html: row.html,
  attachments: row.files.map((file) => draftFileOf(file, links.get(file.id))),
})
