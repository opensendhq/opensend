import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_SYSTEM_EVENTS,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_IMAGE_SAMPLE_URL } from '#api/constants/dashboard-images'
import {
  DASHBOARD_EXTRA_COST_USAGE,
  DASHBOARD_EXTRA_USAGE,
  DASHBOARD_PLANS,
  dashboardExtraCents,
} from '#api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_PLAN_STARTS,
} from '#api/constants/dashboard-sets'
import { PRODUCT_API_URL, PRODUCT_SITE_URL } from '#api/constants/product-config'
import type {
  DashboardEnv,
  DashboardInvoice,
  DashboardPlanMove,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardDocsSnippets,
  DashboardDocsStep,
} from '#api/types/interfaces/dashboard-docs'
import type {
  DashboardDocsAskTurn,
  DashboardDocsInvitation,
  DashboardDocsPaidPlan,
  DashboardDocsPerson,
  DashboardDocsPlatformEvent,
} from '#api/types/interfaces/dashboard-docs-world'
import type {
  FakePlatformDnsConnection,
  FakePlatformSuppression,
} from '#api/types/interfaces/fake-platform'
import type {
  DashboardAutomationStep,
  DashboardAutomationTrigger,
} from '#api/types/interfaces/dashboard-automations'

export const DASHBOARD_DOCS_NOW: number = Date.UTC(2026, 10, 27, 9, 30, 0)

export const DASHBOARD_DOCS_API_URL: string = PRODUCT_API_URL

export const DASHBOARD_DOCS_APP_URL: string = PRODUCT_SITE_URL

export const DASHBOARD_DOCS_OWNER_KEY: string = 'nm_live_docs_owner'

export const DASHBOARD_DOCS_PERSON_KEY: string = 'signed-in'

export const DASHBOARD_DOCS_PERSON: DashboardDocsPerson = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
}

export const DASHBOARD_DOCS_ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: DASHBOARD_DOCS_OWNER_KEY,
  NEXTMAIL_API_URL: 'https://platform.example.com',
  API_URL: DASHBOARD_DOCS_API_URL,
  APP_URL: DASHBOARD_DOCS_APP_URL,
  AUTH_SECRET: 'a secret that only the example world seals with',
  STRIPE_SECRET_KEY: 'sk_docs',
  STRIPE_WEBHOOK_SECRET: 'whsec_docs',
}

export const DASHBOARD_DOCS_ID_SHAPE: RegExp = /^([a-z]+)_(\d+)$/

export const DASHBOARD_DOCS_ID_PAD: number = 2

export const DASHBOARD_DOCS_SECRET_WORDS: number = 4

export const DASHBOARD_DOCS_SECRET_WORD_LENGTH: number = 8

export const DASHBOARD_DOCS_HASH_MULTIPLIER: number = 2_654_435_761

export const DASHBOARD_DOCS_HOOK_STATUS: number = 200

export const DASHBOARD_DOCS_NAME_SEPARATOR: string = '.'

export const DASHBOARD_DOCS_KEY_STEP: string = 'apiKeys.create'

export const DASHBOARD_DOCS_FREE_PLAN_CALLS: readonly string[] = ['workspace.close', 'account.remove']

export const DASHBOARD_DOCS_ALONE_CALLS: readonly string[] = ['account.remove']

export const DASHBOARD_DOCS_CODE_MAILED_CALLS: readonly string[] = ['account.verify']

export const DASHBOARD_DOCS_INVITED_CALLS: readonly string[] = [
  'account.inspect',
  'account.join',
  'account.decline',
]

export const DASHBOARD_DOCS_INVITATION: DashboardDocsInvitation = {
  id: 'mem_harbor',
  workspaceId: 'ws_harbor',
  workspace: 'Harbor',
  slug: 'harbor',
  invitedBy: 'Grace Hopper',
}

export const DASHBOARD_DOCS_TWO_FACTOR_CODE: string = '123456'

export const DASHBOARD_DOCS_OWN_SERVER_CALLS: readonly string[] = [
  'server.get',
  'server.update',
  'server.inspect',
]

export const DASHBOARD_DOCS_SERVER_LIMITS: Record<string, number> = {
  transactional: 25_000,
  contacts: 10_000,
}

export const DASHBOARD_DOCS_HOSTED_CALLS: readonly string[] = ['workspace.get']

export const DASHBOARD_DOCS_HOSTED_LIMITS: Record<string, number> = {
  transactional: 50_000,
  contacts: 20_000,
}

export const DASHBOARD_DOCS_DNS_LINKED_CALLS: readonly string[] = ['domains.dns']

export const DASHBOARD_DOCS_DNS_RETURNS_HERE_CALLS: readonly string[] = ['domains.connect']

export const DASHBOARD_DOCS_DNS_CLAIM_CODE: string = 'dnsc_example'

export const DASHBOARD_DOCS_DNS_CONNECTION: Omit<FakePlatformDnsConnection, 'workspace'> = {
  id: 'dnsl_01',
  provider: 'cloudflare',
  subject: 'ada@example.com',
  account: { id: 'acct_01', name: 'Example Inc' },
  status: 'active',
  zones: [
    {
      id: 'zone_01',
      name: 'example.com',
      active: true,
      records: [
        {
          id: 'dnsr_01',
          name: 'news.example.com',
          type: 'TXT',
          content: 'v=spf1 include:_spf.google.com ~all',
          priority: null,
          locked: false,
          ours: null,
          previous: null,
        },
      ],
    },
  ],
  createdAt: '2026-11-26T09:30:00.000Z',
}

export const DASHBOARD_DOCS_IMPORT_STARTED_CALLS: readonly string[] = ['imports.cancel']

export const DASHBOARD_DOCS_IMPORT_DONE_CALLS: readonly string[] = ['imports.get', 'imports.list']

export const DASHBOARD_DOCS_IMPORT_TICKS: number = 20

export const DASHBOARD_DOCS_DESIGNED_CALLS: readonly string[] = [
  'templates.edit',
  'broadcasts.edit',
]

export const DASHBOARD_DOCS_DESIGNED: Record<string, unknown> = {
  id: 'tmpl_02',
  design: {
    body: [
      { kind: 'Heading', id: 'headline', text: 'Your week at a glance' },
      { kind: 'Text', id: 'summary', text: '{{SUMMARY}}' },
    ],
  },
}

export const DASHBOARD_DOCS_DESIGNED_BROADCAST: Record<string, unknown> = {
  id: 'bc_05',
  design: {
    body: [
      { kind: 'Heading', id: 'headline', text: 'Holiday support hours' },
      {
        kind: 'Text',
        id: 'hours',
        text: 'Hello {{first_name}}, we answer from 9 to 5 until January 2.',
      },
    ],
  },
}

export const DASHBOARD_DOCS_CHECKOUT_URL: string = 'https://pay.example.com/checkout/'

export const DASHBOARD_DOCS_PORTAL_URL: string = 'https://pay.example.com/portal'

export const DASHBOARD_DOCS_INVOICES: DashboardInvoice[] = [
  {
    id: 'in_01',
    number: 'INV-0011',
    createdAt: Date.UTC(2026, 10, 1),
    amountCents: DASHBOARD_PLANS.pro.priceCents,
    currency: 'usd',
    paid: true,
    product: DASHBOARD_PLANS.pro.name,
  },
]

export const DASHBOARD_DOCS_CUSTOMER_ID: string = 'cus_01'

export const DASHBOARD_DOCS_PAYING_CALLS: readonly string[] = [
  'billing.portal',
  'billing.invoices',
  'billing.inspect',
  'billing.edit',
  'billing.update',
  'workspace.get',
  'workspace.update',
]

export const DASHBOARD_DOCS_PAID_PLAN: DashboardDocsPaidPlan = {
  id: DASHBOARD_PLAN_IDS.PRO,
  name: DASHBOARD_PLANS.pro.name,
  limits: DASHBOARD_PLANS.pro.limits,
  interval: DASHBOARD_BILLING_INTERVALS.MONTH,
  subscriptionId: 'sub_01',
  paidUntil: Date.UTC(2026, 11, 1),
}

export const DASHBOARD_DOCS_PAID_EXTRA: number = 4_200

export const DASHBOARD_DOCS_PAID_USAGE: Record<string, number> = {
  [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]:
    (DASHBOARD_PLANS.pro.limits.transactional ?? 0) + DASHBOARD_DOCS_PAID_EXTRA,
  [DASHBOARD_EXTRA_USAGE]: DASHBOARD_DOCS_PAID_EXTRA,
  [DASHBOARD_EXTRA_COST_USAGE]: DASHBOARD_DOCS_PAID_EXTRA * (DASHBOARD_PLANS.pro.extraEmailCents ?? 0),
}

export const DASHBOARD_DOCS_PAID_LEFT_CENTS: number = 721

export const DASHBOARD_DOCS_PLAN_MOVE: DashboardPlanMove = {
  starts: DASHBOARD_PLAN_STARTS.NOW,
  startsAt: DASHBOARD_DOCS_NOW,
  dueCents:
    DASHBOARD_PLANS.max.priceCents -
    DASHBOARD_DOCS_PAID_LEFT_CENTS +
    dashboardExtraCents(DASHBOARD_PLANS.pro.extraEmailCents, DASHBOARD_DOCS_PAID_EXTRA),
  creditCents: 0,
  currency: 'usd',
}

export const DASHBOARD_DOCS_LETTER: Record<string, unknown> = {
  from: 'Acme <hello@mail.example.com>',
  to: 'ada@example.com',
  subject: 'Your receipt for November',
  html: '<p>Thanks for your order.</p>',
  tags: { category: 'receipt' },
}

export const DASHBOARD_DOCS_SCHEDULED_AT: string = '2026-12-04T09:00:00Z'

export const DASHBOARD_DOCS_WEBHOOK_ID: string = 'wh_01'

export const DASHBOARD_DOCS_AUTOMATION: Record<string, unknown> = {
  name: 'Tell the CRM',
  trigger: { kind: 'manual' },
  steps: [{ id: 'tell_crm', kind: 'webhook', name: 'Tell the CRM', webhookId: 'wh_01' }],
}

export const DASHBOARD_DOCS_EVENT_TOPIC: Record<string, unknown> = {
  name: 'Product news',
  description: 'What is new, once a month.',
}

export const DASHBOARD_DOCS_EVENT_TOPIC_CHANGE: Record<string, unknown> = {
  description: 'What is new, twice a month.',
}

export const DASHBOARD_DOCS_EVENT_CONTACT: Record<string, unknown> = {
  email: 'katherine@example.com',
  firstName: 'Katherine',
  audienceIds: ['aud_01'],
}

export const DASHBOARD_DOCS_EVENT_CONTACT_CHANGE: Record<string, unknown> = {
  lastName: 'Johnson',
}

export const DASHBOARD_DOCS_EVENT_DOMAIN: Record<string, unknown> = {
  name: 'updates.example.com',
}

export const DASHBOARD_DOCS_EVENT_DOMAIN_CHANGE: Record<string, unknown> = {
  clickTracking: true,
}

export const DASHBOARD_DOCS_EVENT_SUPPRESSION: Record<string, unknown> = {
  email: 'grace@example.com',
}

export const DASHBOARD_DOCS_EVENT_SUPPRESSED: Record<string, unknown> = {
  email: 'grace@example.com',
  reason: 'manual',
  detail: null,
  addedAt: '2026-12-12T09:00:00.000Z',
}

export const DASHBOARD_DOCS_ENROLLMENT: Record<string, unknown> = {
  email: 'ada@example.com',
  data: { plan: 'pro' },
}

export const DASHBOARD_DOCS_STEPS: DashboardDocsStep[] = [
  { call: DASHBOARD_DOCS_KEY_STEP, input: { name: 'Backend', access: 'full' } },
  { call: 'webhooks.create', input: { url: 'https://example.com/webhooks/mail' } },
  { call: 'webhooks.test', input: { id: DASHBOARD_DOCS_WEBHOOK_ID } },
  { call: 'contactProperties.create', input: { key: 'plan', type: 'string', fallback: 'free' } },
  {
    call: 'topics.create',
    input: { name: 'Release notes', description: 'What changed, as it ships.' },
  },
  {
    call: 'contacts.create',
    input: {
      audienceIds: ['aud_01'],
      email: 'ada@example.com',
      firstName: 'Ada',
      lastName: 'Lovelace',
    },
  },
  {
    call: 'contacts.create',
    input: {
      audienceIds: ['aud_01'],
      email: 'linus@example.com',
      firstName: 'Linus',
      lastName: 'Torvalds',
      status: 'unsubscribed',
    },
  },
  {
    call: 'emails.send',
    input: {
      from: 'Acme <hello@mail.example.com>',
      to: 'ada@example.com',
      subject: 'Your trial ends in three days',
      html: '<p>Your trial ends on Friday.</p>',
      scheduledAt: DASHBOARD_DOCS_SCHEDULED_AT,
    },
  },
  {
    call: 'ask.save',
    input: {
      entries: [
        { id: 'prompt-1', role: 'user', text: 'Which domains are not verified yet?' },
        {
          id: 'answer-1',
          role: 'assistant',
          text: 'Two domains are not verified yet: news.example.com is pending and example.org failed its last check.',
        },
      ],
    },
  },
  { call: 'images.add', input: { url: DASHBOARD_IMAGE_SAMPLE_URL } },
  {
    call: 'inboxes.create',
    input: { address: 'support@mail.example.com', name: 'Support', fromName: 'Acme Support' },
  },
  { call: 'labels.create', input: { id: 'inb_01', name: 'Billing', color: '#2563EB' } },
]

export const DASHBOARD_DOCS_INBOX_STEPS: DashboardDocsStep[] = [
  { call: 'threads.update', input: { id: 'thr_01', assignee: 'ada@example.com' } },
  { call: 'notes.create', input: { id: 'thr_01', text: 'Finance has the invoice.' } },
  {
    call: 'drafts.create',
    input: { email: 'in_01', text: 'Hello Grace, here is the invoice for November again.' },
  },
]

export const DASHBOARD_DOCS_INBOX_EVENT_STEPS: DashboardDocsStep[] = [
  { call: 'inboxes.create', input: { address: 'sales@mail.example.com', name: 'Sales' } },
  { call: 'inboxes.update', input: { id: 'sales@mail.example.com', fromName: 'Acme Sales' } },
  { call: 'inboxes.remove', input: { id: 'sales@mail.example.com' } },
  { call: 'drafts.update', input: { id: 'dft_01', text: 'Hello Grace, here it is again.' } },
  { call: 'drafts.send', input: { id: 'dft_01' } },
  { call: 'drafts.create', input: { email: 'in_01', kind: 'forward', to: 'linus@example.org' } },
  { call: 'drafts.remove', input: { id: 'dft_02' } },
  {
    call: 'threads.update',
    input: { id: 'thr_01', folder: 'archive', addLabels: ['Billing'], assignee: 'mem_grace' },
  },
  { call: 'threads.update', input: { id: 'thr_01', assignee: null } },
]

export const DASHBOARD_DOCS_SUPPRESSIONS: Omit<FakePlatformSuppression, 'workspace'>[] = [
  {
    object: 'suppression',
    id: 'sup_01',
    email: 'old-address@example.net',
    reason: 'bounce',
    detail: '550 5.1.1 The email account does not exist.',
    removable: true,
    createdAt: '2026-11-20T14:02:11.000Z',
  },
  {
    object: 'suppression',
    id: 'sup_02',
    email: 'not-interested@example.org',
    reason: 'complaint',
    detail: null,
    removable: false,
    createdAt: '2026-11-12T08:40:52.000Z',
  },
]

export const DASHBOARD_DOCS_ROUTED_EVENT: string = 'email.routed'

export const DASHBOARD_DOCS_ROUTED_FILE_URL: string = 'https://files.example.com/att_01'

export const DASHBOARD_DOCS_ROUTED_FILE_SIZE: number = 41_213

export const DASHBOARD_DOCS_ROUTED: Record<string, unknown> = {
  routedMessageId: 'rm_01',
  messageId: '<b7f1c2d4@mail.customer.example>',
  from: 'grace@customer.example',
  fromName: 'Grace Hopper',
  subject: 'A question about my invoice',
  to: 'support@mail.example.com',
  recipient: 'support@mail.example.com',
  size: 48_920,
  spam: false,
  content: {
    text: 'Hello, could you send the invoice for November again? Thanks, Grace',
    html: '<p>Hello, could you send the invoice for November again?</p><p>Thanks, Grace</p>',
    truncated: false,
    attachments: [
      {
        id: 'att_01',
        filename: 'invoice-october.pdf',
        mimeType: 'application/pdf',
        size: DASHBOARD_DOCS_ROUTED_FILE_SIZE,
        url: DASHBOARD_DOCS_ROUTED_FILE_URL,
      },
    ],
  },
}

export const DASHBOARD_DOCS_PLATFORM_EVENTS: DashboardDocsPlatformEvent[] = [
  { type: 'email.sent', data: {} },
  { type: 'email.delivered', data: { smtpResponse: '250 2.0.0 OK' } },
  { type: 'email.delivery_delayed', data: { diagnostic: '451 4.7.1 Try again later.' } },
  { type: 'email.bounced', data: { diagnostic: '550 5.1.1 The email account does not exist.' } },
  { type: 'email.opened', data: {} },
  { type: 'email.clicked', data: { url: 'https://example.com/receipts/november' } },
  { type: 'email.complained', data: {} },
  { type: 'email.failed', data: { error: 'The message was refused before it left.' } },
]

export const DASHBOARD_DOCS_ASK_TURNS: DashboardDocsAskTurn[] = [
  { text: '', tool: 'domains_list', args: {} },
  {
    text: 'Two domains are not verified yet: news.example.com is pending and example.org failed its last check.',
    tool: null,
    args: {},
  },
]

export const DASHBOARD_DOCS_TURNS: Record<string, DashboardDocsAskTurn[]> = {
  'drafts.write': [
    {
      text: '{"text":"Hello Grace,\\n\\nYour refund is on its way. It takes three days to reach your account."}',
      tool: null,
      args: {},
    },
  ],
}

export const DASHBOARD_DOCS_FAILED: string = 'The example world could not be prepared'

export const DASHBOARD_DOCS_SNIPPET_FOLDER: string = '../../test/docs'

export const DASHBOARD_DOCS_SNIPPET_FILES: DashboardDocsSnippets = {
  sdkSetup: 'sdk-setup.ts',
  sdkOptions: 'sdk-options.ts',
  firstEmail: 'first-email.ts',
  sdkCalls: 'sdk-calls.ts',
  sdkErrors: 'sdk-errors.ts',
  sdkIdempotent: 'sdk-idempotent.ts',
  webhookHandler: 'webhook-handler.ts',
  eventFromPayment: 'event-from-payment.ts',
  branchByPlan: 'branch-by-plan.ts',
  sendAttachments: 'send-attachments.json',
  sendTemplate: 'send-template.json',
  sendReceipt: 'send-receipt.ts',
  trialEnding: 'trial-ending.ts',
  templateDesign: 'template-design.ts',
  templateStarter: 'template-starter.ts',
  broadcastStarter: 'broadcast-starter.ts',
  cliCommands: 'cli-commands.sh',
  cliRelease: 'cli-release.yml',
  mcpCall: 'mcp-call.sh',
  mcpCheck: 'mcp-check.sh',
  pythonSetup: 'python-setup.py',
  pythonOptions: 'python-options.py',
  pythonFirstEmail: 'python-first-email.py',
  pythonCalls: 'python-calls.py',
  pythonErrors: 'python-errors.py',
  pythonWebhook: 'python-webhook.py',
  rubySetup: 'ruby-setup.rb',
  rubyOptions: 'ruby-options.rb',
  rubyFirstEmail: 'ruby-first-email.rb',
  rubyCalls: 'ruby-calls.rb',
  rubyErrors: 'ruby-errors.rb',
  rubyWebhook: 'ruby-webhook.rb',
  goSetup: 'go-setup.go',
  goOptions: 'go-options.go',
  goFirstEmail: 'go-first-email.go',
  goCalls: 'go-calls.go',
  goErrors: 'go-errors.go',
  goWebhook: 'go-webhook.go',
  phpSetup: 'php-setup.php',
  phpOptions: 'php-options.php',
  phpFirstEmail: 'php-first-email.php',
  phpCalls: 'php-calls.php',
  phpErrors: 'php-errors.php',
  phpWebhook: 'php-webhook.php',
  javaSetup: 'java-setup.java',
  javaOptions: 'java-options.java',
  javaFirstEmail: 'java-first-email.java',
  javaCalls: 'java-calls.java',
  javaErrors: 'java-errors.java',
  javaWebhook: 'java-webhook.java',
  dotnetSetup: 'dotnet-setup.cs',
  dotnetOptions: 'dotnet-options.cs',
  dotnetFirstEmail: 'dotnet-first-email.cs',
  dotnetCalls: 'dotnet-calls.cs',
  dotnetErrors: 'dotnet-errors.cs',
  dotnetWebhook: 'dotnet-webhook.cs',
  rustSetup: 'rust-setup.rs',
  rustOptions: 'rust-options.rs',
  rustFirstEmail: 'rust-first-email.rs',
  rustCalls: 'rust-calls.rs',
  rustErrors: 'rust-errors.rs',
  rustWebhook: 'rust-webhook.rs',
  laravelMailer: 'laravel-mailer.php',
  laravelSend: 'laravel-send.php',
  laravelFacade: 'laravel-facade.php',
  laravelWebhook: 'laravel-webhook.php',
}

export const DASHBOARD_DOCS_BACKFILL_ID: string = 'auto_members'

export const DASHBOARD_DOCS_BACKFILL_NAME: string = 'Welcome to the newsletter'

export const DASHBOARD_DOCS_BACKFILL_ABOUT: string = 'Greets everyone who joins the newsletter.'

export const DASHBOARD_DOCS_BACKFILL_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
  event: DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED,
  audienceId: 'aud_01',
}

export const DASHBOARD_DOCS_BACKFILL_STEPS: DashboardAutomationStep[] = [
  {
    id: 'welcome',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    from: 'Acme <hello@mail.example.com>',
    subject: 'Welcome to the newsletter',
    html: '<p>Hi {{first_name}}, glad to have you.</p>',
  },
]

export const DASHBOARD_DOCS_BACKFILL_CALLS: readonly string[] = ['automations.backfill']
