import {
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_SOURCES,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_MODES,
  DASHBOARD_OBJECTS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

export const DASHBOARD_INBOX_SAMPLE_TIME: string = '2026-12-27T09:00:00.000Z'

export const DASHBOARD_INBOX_LABEL_SAMPLE: Record<string, unknown> = {
  id: 'lbl_test',
  name: 'Billing',
  color: '#2563EB',
}

export const DASHBOARD_INBOX_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.INBOX,
  id: 'inb_test',
  address: 'support@mail.example.com',
  name: 'Support',
  fromName: 'Acme Support',
  unread: 1,
  lastReceivedAt: DASHBOARD_INBOX_SAMPLE_TIME,
  createdAt: DASHBOARD_INBOX_SAMPLE_TIME,
  updatedAt: DASHBOARD_INBOX_SAMPLE_TIME,
  domainId: 'dom_test',
  receiving: true,
  receivingAddress: null,
  blocked: [],
  drafts: 0,
  labels: [
    {
      object: DASHBOARD_OBJECTS.INBOX_LABEL,
      ...DASHBOARD_INBOX_LABEL_SAMPLE,
      createdAt: DASHBOARD_INBOX_SAMPLE_TIME,
    },
  ],
  agent: { instructions: null, tone: null, actions: [] },
}

export const DASHBOARD_THREAD_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.THREAD,
  id: 'thr_test',
  inboxId: 'inb_test',
  subject: 'A question about my invoice',
  folder: DASHBOARD_INBOX_FOLDERS.INBOX,
  read: false,
  labels: [],
  assignee: null,
  from: 'Ada Lovelace <ada@example.com>',
  to: ['support@mail.example.com'],
  cc: [],
  bcc: [],
  people: ['Ada Lovelace <ada@example.com>'],
  snippet: 'Hello, could you send the invoice for November again?',
  emails: 1,
  drafts: 0,
  hasAttachments: false,
  deletesAt: null,
  createdAt: DASHBOARD_INBOX_SAMPLE_TIME,
  activeAt: DASHBOARD_INBOX_SAMPLE_TIME,
}

export const DASHBOARD_THREAD_ARRIVED_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.THREAD_EMAIL,
  id: 'in_test',
  threadId: 'thr_test',
  direction: DASHBOARD_INBOX_DIRECTIONS.INBOUND,
  from: 'Ada Lovelace <ada@example.com>',
  to: ['support@mail.example.com'],
  cc: [],
  bcc: [],
  replyTo: [],
  subject: 'A question about my invoice',
  messageId: '<b7f1c2d4@mail.example.com>',
  read: false,
  source: DASHBOARD_INBOX_SOURCES.SYSTEM,
  author: null,
  mode: DASHBOARD_MODES.LIVE,
  attachments: [],
  createdAt: DASHBOARD_INBOX_SAMPLE_TIME,
}

export const DASHBOARD_THREAD_SENT_SAMPLE: Record<string, unknown> = {
  ...DASHBOARD_THREAD_ARRIVED_SAMPLE,
  id: 'em_test',
  direction: DASHBOARD_INBOX_DIRECTIONS.OUTBOUND,
  from: 'Acme Support <support@mail.example.com>',
  to: ['ada@example.com'],
  replyTo: ['support@mail.example.com'],
  subject: 'Re: A question about my invoice',
  messageId: null,
  read: true,
  source: DASHBOARD_INBOX_SOURCES.DASHBOARD,
  author: 'Grace Hopper',
}

export const DASHBOARD_DRAFT_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.DRAFT,
  id: 'dft_test',
  inboxId: 'inb_test',
  threadId: 'thr_test',
  emailId: 'in_test',
  kind: DASHBOARD_DRAFT_KINDS.REPLY,
  to: ['ada@example.com'],
  cc: [],
  bcc: [],
  subject: 'Re: A question about my invoice',
  snippet: 'Hello Ada, here it is again.',
  source: DASHBOARD_INBOX_SOURCES.AGENT,
  author: null,
  sentId: null,
  createdAt: DASHBOARD_INBOX_SAMPLE_TIME,
  updatedAt: DASHBOARD_INBOX_SAMPLE_TIME,
  attachments: [],
}

const inboxSample = (
  source: string,
  fields: Record<string, unknown>,
): Record<string, unknown> => ({ source, inboxId: 'inb_test', ...fields, test: true })

const threadSample = (
  source: string,
  fields: Record<string, unknown>,
): Record<string, unknown> =>
  inboxSample(source, { threadId: 'thr_test', thread: DASHBOARD_THREAD_SAMPLE, ...fields })

export const DASHBOARD_INBOX_EVENT_SAMPLES: Partial<
  Record<DashboardWebhookEvent, Record<string, unknown>>
> = {
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_CREATED]: inboxSample(DASHBOARD_INBOX_SOURCES.DASHBOARD, {
    inbox: DASHBOARD_INBOX_SAMPLE,
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_UPDATED]: inboxSample(DASHBOARD_INBOX_SOURCES.DASHBOARD, {
    inbox: DASHBOARD_INBOX_SAMPLE,
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DELETED]: inboxSample(DASHBOARD_INBOX_SOURCES.DASHBOARD, {}),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_CREATED]: threadSample(DASHBOARD_INBOX_SOURCES.SYSTEM, {
    emailId: 'in_test',
    email: DASHBOARD_THREAD_ARRIVED_SAMPLE,
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_FOLDER_UPDATED]: threadSample(
    DASHBOARD_INBOX_SOURCES.DASHBOARD,
    {
      from: DASHBOARD_INBOX_FOLDERS.INBOX,
      to: DASHBOARD_INBOX_FOLDERS.ARCHIVE,
      thread: { ...DASHBOARD_THREAD_SAMPLE, folder: DASHBOARD_INBOX_FOLDERS.ARCHIVE },
    },
  ),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_LABELS_UPDATED]: threadSample(
    DASHBOARD_INBOX_SOURCES.DASHBOARD,
    {
      added: [DASHBOARD_INBOX_LABEL_SAMPLE],
      removed: [],
      thread: { ...DASHBOARD_THREAD_SAMPLE, labels: [DASHBOARD_INBOX_LABEL_SAMPLE] },
    },
  ),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_ASSIGNED]: threadSample(
    DASHBOARD_INBOX_SOURCES.DASHBOARD,
    {
      assigneeEmail: 'grace@example.com',
      assignedByEmail: 'linus@example.com',
      previousAssigneeEmail: null,
    },
  ),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_UNASSIGNED]: threadSample(
    DASHBOARD_INBOX_SOURCES.DASHBOARD,
    { previousAssigneeEmail: 'grace@example.com' },
  ),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED]: threadSample(DASHBOARD_INBOX_SOURCES.SYSTEM, {
    emailId: 'in_test',
    email: DASHBOARD_THREAD_ARRIVED_SAMPLE,
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_SENT]: threadSample(DASHBOARD_INBOX_SOURCES.DASHBOARD, {
    emailId: 'em_test',
    email: DASHBOARD_THREAD_SENT_SAMPLE,
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_CREATED]: threadSample(DASHBOARD_INBOX_SOURCES.AGENT, {
    draftId: 'dft_test',
    draft: DASHBOARD_DRAFT_SAMPLE,
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_UPDATED]: threadSample(DASHBOARD_INBOX_SOURCES.DASHBOARD, {
    draftId: 'dft_test',
    draft: DASHBOARD_DRAFT_SAMPLE,
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_DELETED]: threadSample(DASHBOARD_INBOX_SOURCES.DASHBOARD, {
    draftId: 'dft_test',
  }),
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_SENT]: threadSample(DASHBOARD_INBOX_SOURCES.DASHBOARD, {
    emailId: 'em_test',
    email: DASHBOARD_THREAD_SENT_SAMPLE,
    draftId: 'dft_test',
    draft: { ...DASHBOARD_DRAFT_SAMPLE, sentId: 'em_test' },
  }),
}
