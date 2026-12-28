import type {
  DashboardInboxAgentValues,
  DashboardInboxDomain,
  DashboardInboxItem,
  DashboardInboxStartValues,
} from '@/types/interfaces/dashboard-inboxes'
import type {
  DashboardApiDraft,
  DashboardApiInboxLabel,
  DashboardApiThread,
  DashboardApiThreadEmail,
  DashboardApiThreadSummary,
} from '@/types/types/dashboard-api'
import type { SiteInboxesThread } from '@/types/types/site-inboxes'
import {
  SITE_INBOUND_AGES,
  SITE_INBOUND_EMAIL_DOMAIN,
  SITE_INBOUND_EMAIL_FILE,
  SITE_INBOUND_EMAIL_FILE_BYTES,
  SITE_INBOUND_EMAIL_FILE_TYPE,
  SITE_INBOUND_EMAIL_SENDER,
  SITE_INBOUND_EMAIL_SUBJECT,
  SITE_INBOUND_EMAIL_TO,
} from '@/constants/site-inbound-mail'
import { DASHBOARD_SENDER_CHECKS } from '@repo/api/constants/dashboard-inbound'
import {
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_SOURCES,
  DASHBOARD_INBOX_TONES,
} from '@repo/api/constants/dashboard-inboxes'
import {
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_OBJECTS,
} from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_AGENT_EXAMPLES } from '@/constants/dashboard-inbox-copy'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_INBOXES_ID: string = 'inb_01'

export const SITE_INBOXES_NAME: string = 'Support'

export const SITE_INBOXES_SENDER: string = 'Acme Support'

export const SITE_INBOXES_UNREAD: number = 2

export const SITE_INBOXES_VALUES: DashboardInboxStartValues = {
  local: 'support',
  domain: SITE_INBOUND_EMAIL_DOMAIN,
  name: SITE_INBOXES_NAME,
  fromName: SITE_INBOXES_SENDER,
  forwarding: false,
}

export const SITE_INBOXES_DOMAIN: DashboardInboxDomain = {
  name: SITE_INBOUND_EMAIL_DOMAIN,
  receives: true,
  sendsOnly: false,
}

export const SITE_INBOXES_ROWS = (): DashboardInboxItem[] => [
  {
    id: SITE_INBOXES_ID,
    address: SITE_INBOUND_EMAIL_TO,
    name: SITE_INBOXES_NAME,
    unread: SITE_INBOXES_UNREAD,
    received: m['homepage.send.now'](),
  },
  {
    id: 'inb_02',
    address: `billing@${SITE_INBOUND_EMAIL_DOMAIN}`,
    name: 'Billing',
    unread: 0,
    received: m['homepage.console.sentHours']({ count: 3 }),
  },
  {
    id: 'inb_03',
    address: `jobs@${SITE_INBOUND_EMAIL_DOMAIN}`,
    name: 'Jobs',
    unread: 4,
    received: m['homepage.console.sentYesterday'](),
  },
]

export const SITE_INBOXES_AT: string = '2026-11-27T09:30:00.000Z'

export const SITE_INBOXES_BILLING: DashboardApiInboxLabel = {
  object: DASHBOARD_OBJECTS.INBOX_LABEL,
  id: 'lbl_01',
  name: 'Billing',
  color: '#2563EB',
  createdAt: SITE_INBOXES_AT,
}

export const SITE_INBOXES_SIGN_IN: DashboardApiInboxLabel = {
  object: DASHBOARD_OBJECTS.INBOX_LABEL,
  id: 'lbl_02',
  name: 'Sign-in',
  color: '#EA580C',
  createdAt: SITE_INBOXES_AT,
}

export const SITE_INBOXES_ADA: NonNullable<DashboardApiThreadSummary['assignee']> = {
  id: 'mem_01',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
}

export const SITE_INBOXES_KATHERINE: NonNullable<DashboardApiThreadSummary['assignee']> = {
  id: 'mem_02',
  name: 'Katherine Johnson',
  email: 'katherine@example.org',
}

export const SITE_INBOXES_THREAD_ID: string = 'thr_06'

export const SITE_INBOXES_DRAFTED_ID: string = 'thr_05'

export const SITE_INBOXES_DRAFTED_SUBJECT: string = 'The reset link has expired'

export const SITE_INBOXES_DRAFTED_SENDER: string = 'Alan Turing <alan@customer.example>'

export const SITE_INBOXES_THREADS: SiteInboxesThread[] = [
  {
    id: SITE_INBOXES_THREAD_ID,
    people: 'Grace Hopper',
    emails: 3,
    drafts: 0,
    subject: SITE_INBOUND_EMAIL_SUBJECT,
    snippet: 'The one for Example Ltd, please.',
    unread: true,
    filed: true,
    labels: [SITE_INBOXES_BILLING],
    assignee: SITE_INBOXES_ADA,
  },
  {
    id: SITE_INBOXES_DRAFTED_ID,
    people: 'Alan Turing',
    emails: 1,
    drafts: 1,
    subject: SITE_INBOXES_DRAFTED_SUBJECT,
    snippet: 'I asked for a new password twice this morning.',
    unread: true,
    filed: false,
    labels: [SITE_INBOXES_SIGN_IN],
    assignee: null,
  },
  {
    id: 'thr_04',
    people: 'Margaret Hamilton',
    emails: 2,
    drafts: 0,
    subject: 'Can I change my billing address?',
    snippet: 'Thank you, that worked.',
    unread: false,
    filed: false,
    labels: [SITE_INBOXES_BILLING],
    assignee: SITE_INBOXES_KATHERINE,
  },
  {
    id: 'thr_03',
    people: 'Hedy Lamarr',
    emails: 4,
    drafts: 0,
    subject: 'Two people on one account',
    snippet: 'Could you add my colleague as well?',
    unread: false,
    filed: false,
    labels: [],
    assignee: SITE_INBOXES_ADA,
  },
  {
    id: 'thr_02',
    people: 'Edsger Dijkstra',
    emails: 1,
    drafts: 1,
    subject: 'Can I export my orders?',
    snippet: 'One file with all of them would be enough.',
    unread: false,
    filed: false,
    labels: [],
    assignee: null,
  },
  {
    id: 'thr_01',
    people: 'Dennis Ritchie',
    emails: 2,
    drafts: 0,
    subject: 'Thank you',
    snippet: 'It works now. Have a good week!',
    unread: false,
    filed: false,
    labels: [],
    assignee: SITE_INBOXES_KATHERINE,
  },
  {
    id: 'thr_08',
    people: 'Barbara Liskov',
    emails: 2,
    drafts: 0,
    subject: 'Is there a price for schools?',
    snippet: 'We are twelve people.',
    unread: false,
    filed: false,
    labels: [SITE_INBOXES_BILLING],
    assignee: SITE_INBOXES_ADA,
  },
  {
    id: 'thr_07',
    people: 'Radia Perlman',
    emails: 3,
    drafts: 0,
    subject: 'The app signs me out',
    snippet: 'It happened again this morning.',
    unread: false,
    filed: false,
    labels: [SITE_INBOXES_SIGN_IN],
    assignee: null,
  },
]

export const SITE_INBOXES_AGES = (): string[] => [
  ...SITE_INBOUND_AGES(),
  m['homepage.console.sentDays']({ count: 2 }),
  m['homepage.console.sentDays']({ count: 3 }),
]

export const SITE_INBOXES_THREAD_ROWS: number = 4

export const SITE_INBOXES_HERO_ROWS: number = 6

export const SITE_INBOXES_ARRIVED: Omit<
  DashboardApiThreadEmail,
  'id' | 'threadId' | 'from' | 'subject' | 'text' | 'createdAt'
> = {
  object: DASHBOARD_OBJECTS.THREAD_EMAIL,
  direction: DASHBOARD_INBOX_DIRECTIONS.INBOUND,
  to: [SITE_INBOUND_EMAIL_TO],
  cc: [],
  bcc: [],
  replyTo: [],
  senderCheck: DASHBOARD_SENDER_CHECKS.VERIFIED,
  newcomer: false,
  messageId: null,
  read: true,
  source: DASHBOARD_INBOX_SOURCES.SYSTEM,
  author: null,
  mode: DASHBOARD_MODES.LIVE,
  attachments: [],
  html: null,
  bodyReason: null,
  status: null,
}

export const SITE_INBOXES_EMAILS: DashboardApiThreadEmail[] = [
  {
    ...SITE_INBOXES_ARRIVED,
    id: 'in_01',
    threadId: SITE_INBOXES_THREAD_ID,
    from: SITE_INBOUND_EMAIL_SENDER,
    subject: SITE_INBOUND_EMAIL_SUBJECT,
    text: 'Hello, could you send the invoice for November again? This is the one I have.\n\nThanks, Grace',
    createdAt: SITE_INBOXES_AT,
    attachments: [
      {
        id: 'file_01',
        filename: SITE_INBOUND_EMAIL_FILE,
        mimeType: SITE_INBOUND_EMAIL_FILE_TYPE,
        size: SITE_INBOUND_EMAIL_FILE_BYTES,
        contentId: null,
        downloadUrl: SITE_INBOUND_EMAIL_FILE,
        inlineUrl: null,
        reason: null,
      },
    ],
  },
  {
    ...SITE_INBOXES_ARRIVED,
    id: 'em_01',
    threadId: SITE_INBOXES_THREAD_ID,
    direction: DASHBOARD_INBOX_DIRECTIONS.OUTBOUND,
    senderCheck: null,
    source: DASHBOARD_INBOX_SOURCES.DASHBOARD,
    author: SITE_INBOXES_ADA.name,
    status: DASHBOARD_EMAIL_STATUSES.DELIVERED,
    from: `${SITE_INBOXES_SENDER} <${SITE_INBOUND_EMAIL_TO}>`,
    to: ['grace@customer.example'],
    subject: `Re: ${SITE_INBOUND_EMAIL_SUBJECT}`,
    text: 'Hello Grace, which company is it for? You have two accounts with us.\n\nAda',
    createdAt: '2026-11-27T10:05:00.000Z',
  },
  {
    ...SITE_INBOXES_ARRIVED,
    id: 'in_02',
    threadId: SITE_INBOXES_THREAD_ID,
    from: SITE_INBOUND_EMAIL_SENDER,
    subject: `Re: ${SITE_INBOUND_EMAIL_SUBJECT}`,
    text: 'The one for Example Ltd, please.\n\nGrace',
    createdAt: '2026-11-27T12:41:00.000Z',
  },
]

export const SITE_INBOXES_EMAIL_AGES = (): string[] => [
  m['homepage.console.sentHours']({ count: 3 }),
  m['homepage.console.sentHour'](),
  m['homepage.send.now'](),
]

export const SITE_INBOXES_THREAD: DashboardApiThread = {
  object: DASHBOARD_OBJECTS.THREAD,
  id: SITE_INBOXES_THREAD_ID,
  inboxId: SITE_INBOXES_ID,
  subject: SITE_INBOUND_EMAIL_SUBJECT,
  folder: DASHBOARD_INBOX_FOLDERS.INBOX,
  read: true,
  labels: [SITE_INBOXES_BILLING],
  assignee: SITE_INBOXES_ADA,
  from: SITE_INBOUND_EMAIL_SENDER,
  to: [SITE_INBOUND_EMAIL_TO],
  cc: [],
  bcc: [],
  people: [SITE_INBOUND_EMAIL_SENDER],
  snippet: 'The one for Example Ltd, please.',
  emails: SITE_INBOXES_EMAILS.length,
  drafts: 0,
  hasAttachments: true,
  deletesAt: null,
  createdAt: SITE_INBOXES_AT,
  activeAt: '2026-11-27T12:41:00.000Z',
  notes: [
    {
      object: DASHBOARD_OBJECTS.NOTE,
      id: 'note_01',
      threadId: SITE_INBOXES_THREAD_ID,
      text: 'Finance has the invoice. It is in the shared folder.',
      author: SITE_INBOXES_KATHERINE.name,
      createdAt: SITE_INBOXES_AT,
    },
  ],
  openDrafts: [],
}

export const SITE_INBOXES_ASKED: DashboardApiThreadEmail = {
  ...SITE_INBOXES_ARRIVED,
  id: 'in_03',
  threadId: SITE_INBOXES_DRAFTED_ID,
  from: SITE_INBOXES_DRAFTED_SENDER,
  subject: SITE_INBOXES_DRAFTED_SUBJECT,
  text: 'Hello, I asked for a new password twice this morning, and both links say they have expired. What can I do?\n\nAlan',
  createdAt: SITE_INBOXES_AT,
}

export const SITE_INBOXES_DRAFT: DashboardApiDraft = {
  object: DASHBOARD_OBJECTS.DRAFT,
  id: 'dft_01',
  inboxId: SITE_INBOXES_ID,
  threadId: SITE_INBOXES_DRAFTED_ID,
  emailId: SITE_INBOXES_ASKED.id,
  kind: DASHBOARD_DRAFT_KINDS.REPLY,
  to: ['alan@customer.example'],
  cc: [],
  bcc: [],
  subject: `Re: ${SITE_INBOXES_DRAFTED_SUBJECT}`,
  snippet: 'Hello Alan, thank you for writing.',
  source: DASHBOARD_INBOX_SOURCES.AGENT,
  author: null,
  sentId: null,
  attachments: [],
  withFiles: null,
  createdAt: SITE_INBOXES_AT,
  updatedAt: SITE_INBOXES_AT,
  text: 'Hello Alan,\n\nthank you for writing. Which address do you sign in with, and when did you open the second link? With both I can look up what happened.',
  html: null,
}

export const SITE_INBOXES_AGENT = (): DashboardInboxAgentValues => ({
  instructions: DASHBOARD_AGENT_EXAMPLES[0]?.text() ?? '',
  tone: DASHBOARD_INBOX_TONES.CONCISE_PROFESSIONAL,
  actions: [
    DASHBOARD_INBOX_ACTIONS.DRAFT_REPLY,
    DASHBOARD_INBOX_ACTIONS.ADD_LABELS,
    DASHBOARD_INBOX_ACTIONS.MARK_AS_SPAM,
  ],
})
