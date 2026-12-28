import { DASHBOARD_INBOX_ACTIONS, DASHBOARD_INBOX_TONES } from '#api/constants/dashboard-inboxes'
import type {
  DashboardDocsContactForm,
  DashboardDocsInboxBlocking,
  DashboardDocsInboxForwarding,
} from '#api/types/interfaces/dashboard-docs'
import type { DashboardInboxAgent } from '#api/types/interfaces/dashboard-inboxes'

export const DASHBOARD_DOCS_INBOX_AGENT: DashboardInboxAgent = {
  instructions:
    'You answer support emails for Acme. A refund is possible within 30 days and takes three days to arrive.\n\nDraft a reply when somebody asks for help. Add the label Billing to anything about money, and assign it to grace@example.com. Archive automatic answers.',
  tone: DASHBOARD_INBOX_TONES.CONCISE_PROFESSIONAL,
  actions: [
    DASHBOARD_INBOX_ACTIONS.DRAFT_REPLY,
    DASHBOARD_INBOX_ACTIONS.ADD_LABELS,
    DASHBOARD_INBOX_ACTIONS.ASSIGN_THREAD,
    DASHBOARD_INBOX_ACTIONS.ARCHIVE,
  ],
}

export const DASHBOARD_DOCS_INBOX_FORWARDING: DashboardDocsInboxForwarding = {
  address: 'support@example.com',
  name: 'Support',
  forwarding: true,
}

export const DASHBOARD_DOCS_INBOX_BLOCKING: DashboardDocsInboxBlocking = {
  block: ['offers@spam.example', '@junk.example'],
}

export const DASHBOARD_DOCS_CONTACT_FORM: DashboardDocsContactForm = {
  from: 'Contact form <forms@mail.example.com>',
  to: 'support@mail.example.com',
  replyTo: 'grace@customer.example',
  subject: 'Message from Grace Hopper',
  text: 'I was charged twice this month. Can you check?\n\nGrace Hopper, grace@customer.example',
}
