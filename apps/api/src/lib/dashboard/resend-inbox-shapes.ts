import { DASHBOARD_INBOUND_TYPE_FALLBACK } from '#api/constants/dashboard-inbound'
import { DASHBOARD_DRAFT_KINDS, DASHBOARD_INBOX_SOURCES } from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_RESEND_DRAFT_TYPES,
  DASHBOARD_RESEND_INBOX_OBJECTS,
  DASHBOARD_RESEND_PIPELINE_EVENTS,
} from '#api/constants/dashboard-resend-inboxes'
import type {
  draftSummary,
  draftView,
  inboxAgentView,
  inboxLabelView,
  inboxSummary,
  inboxView,
  threadEmailSummary,
  threadEmailView,
  threadFoundView,
  threadSummary,
} from '#api/lib/dashboard/inbox-views'
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'
import type { z } from 'zod'

export const resendInboxItemOf = (inbox: z.output<typeof inboxSummary>) => ({
  id: inbox.id,
  name: inbox.name,
  email_address: inbox.address,
  from_name: inbox.fromName,
  unread: inbox.unread,
  last_received: inbox.lastReceivedAt,
  created_at: inbox.createdAt,
  updated_at: inbox.updatedAt,
})

export const resendInboxOf = (inbox: z.output<typeof inboxView>) => ({
  object: DASHBOARD_RESEND_INBOX_OBJECTS.INBOX,
  ...resendInboxItemOf(inbox),
  domain_id: inbox.domainId,
  receiving_address: inbox.receivingAddress,
  drafts: inbox.drafts,
})

export const resendAgentOf = ({
  instructions,
  tone,
  actions,
}: z.output<typeof inboxAgentView>) => ({
  object: DASHBOARD_RESEND_INBOX_OBJECTS.AGENT,
  instructions,
  tone,
  actions,
})

export const resendLabelOf = ({ id, name, color, createdAt }: z.output<typeof inboxLabelView>) => ({
  id,
  name,
  color,
  created_at: createdAt,
})

export const resendThreadItemOf = (thread: z.output<typeof threadSummary>) => ({
  id: thread.id,
  subject: thread.subject || null,
  from: thread.from || null,
  to: thread.to,
  cc: thread.cc,
  bcc: thread.bcc,
  labels: thread.labels,
  email_count: thread.emails,
  has_attachment: thread.hasAttachments,
  has_draft: thread.drafts > 0,
  read: thread.read,
  received_at: thread.activeAt,
  folder: thread.folder,
})

export const resendThreadFoundOf = (thread: z.output<typeof threadFoundView>) => ({
  ...resendThreadItemOf(thread),
  matched_email_id: thread.matchedEmailId,
})

export const resendThreadOf = (thread: z.output<typeof threadSummary>) => ({
  object: DASHBOARD_RESEND_INBOX_OBJECTS.THREAD,
  id: thread.id,
  subject: thread.subject || null,
  folder: thread.folder,
  labels: thread.labels,
  read: thread.read,
})

const emailToldOf = (email: z.output<typeof threadEmailSummary>) => ({
  id: email.id,
  direction: email.direction,
  from: email.from,
  to: email.to,
  cc: email.cc,
  bcc: email.bcc,
  reply_to: email.replyTo,
  subject: email.subject || null,
  message_id: email.messageId,
  attachments: email.attachments.map(({ id, filename, size }) => ({ id, filename, size })),
  read: email.read,
  received_at: email.createdAt,
})

export const resendThreadEmailOf = (email: z.output<typeof threadEmailView>) => ({
  ...emailToldOf(email),
  html: email.html,
  text: email.text,
})

const isStandalone = ({ kind }: z.output<typeof draftSummary>): boolean =>
  kind === DASHBOARD_DRAFT_KINDS.NEW

const draftHeadOf = (draft: z.output<typeof draftSummary>) => ({
  id: draft.id,
  type: isStandalone(draft)
    ? DASHBOARD_RESEND_DRAFT_TYPES.STANDALONE
    : DASHBOARD_RESEND_DRAFT_TYPES.REPLY,
  to: draft.to,
  cc: draft.cc,
  bcc: draft.bcc,
  subject: draft.subject || null,
  thread_id: isStandalone(draft) ? null : draft.threadId,
  reply_to_email_id: draft.emailId,
  updated_at: draft.updatedAt,
  attachments: draft.attachments.map(({ id, filename, mimeType, size }) => ({
    id,
    filename,
    content_type: mimeType ?? DASHBOARD_INBOUND_TYPE_FALLBACK,
    size: size ?? 0,
  })),
})

export const resendDraftItemOf = (draft: z.output<typeof draftSummary>) => ({
  ...draftHeadOf(draft),
  snippet: draft.snippet || null,
})

const draftToldOf = (draft: z.output<typeof draftSummary>) => ({
  object: DASHBOARD_RESEND_INBOX_OBJECTS.DRAFT,
  ...draftHeadOf(draft),
  email_id: draft.sentId,
  created_at: draft.createdAt,
})

export const resendDraftOf = (draft: z.output<typeof draftView>) => ({
  ...draftToldOf(draft),
  html: draft.html,
  text: draft.text,
})

const shaped = <Held>(value: unknown, shape: (held: Held) => unknown): unknown =>
  value ? shape(value as Held) : undefined

export const resendInboxEventOf = (
  type: DashboardWebhookEvent,
  data: Record<string, unknown>,
): Record<string, unknown> => ({
  from: data.from,
  to: data.to,
  added: data.added,
  removed: data.removed,
  assignee_email: data.assigneeEmail,
  assigned_by_email: data.assignedByEmail,
  previous_assignee_email: data.previousAssigneeEmail,
  source: DASHBOARD_RESEND_PIPELINE_EVENTS.includes(type)
    ? DASHBOARD_INBOX_SOURCES.SYSTEM
    : data.source,
  inbox_id: data.inboxId,
  thread_id: data.threadId,
  email_id: data.emailId,
  draft_id: data.draftId,
  inbox: shaped(data.inbox, resendInboxOf),
  thread: shaped(data.thread, resendThreadOf),
  email: shaped(data.email, emailToldOf),
  draft: shaped(data.draft, draftToldOf),
})
