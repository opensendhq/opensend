import type { DocsSceneMarks, DocsScenes } from '@/types/interfaces/docs'
import type { DashboardAskFileNote } from '@repo/api/types/interfaces/dashboard-ask'
import type { DashboardOauthParty } from '@repo/api/types/interfaces/dashboard-oauth'
import type { DashboardSetupValues } from '@/types/types/dashboard-setup'
import type { DocsScene } from '@/types/types/docs'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
} from '@/constants/site-server-versions'
import type { DashboardServerSendingBlocked } from '@/types/types/dashboard-server'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { m } from '@repo/messages/paraglide/messages'

export const DOCS_SCENES: DocsScenes = {
  DOMAINS: 'domains',
  DOMAIN_ADD: 'domain-add',
  DOMAIN_PENDING: 'domain-pending',
  DOMAIN_VERIFIED: 'domain-verified',
  API_KEYS: 'api-keys',
  API_KEY_CREATE: 'api-key-create',
  API_KEY_SHOWN: 'api-key-shown',
  API_KEY_TEST: 'api-key-test',
  API_KEY_TEST_SHOWN: 'api-key-test-shown',
  EMAILS: 'emails',
  EMAIL_SEND: 'email-send',
  EMAIL_SENT: 'email-sent',
  RECEIVED: 'received',
  RECEIVED_EMAIL: 'received-email',
  SUPPRESSED: 'suppressed',
  SUPPRESSION_ADD: 'suppression-add',
  SUPPRESSED_ADDED: 'suppressed-added',
  WEBHOOKS: 'webhooks',
  WEBHOOK_ADD: 'webhook-add',
  WEBHOOK_SECRET: 'webhook-secret',
  WEBHOOK_DELIVERIES: 'webhook-deliveries',
  TEMPLATES: 'templates',
  TEMPLATE_STUDIO: 'template-studio',
  AUDIENCES: 'audiences',
  AUDIENCE: 'audience',
  BROADCAST_NEW: 'broadcast-new',
  BROADCAST_STUDIO: 'broadcast-studio',
  AUTOMATIONS: 'automations',
  AUTOMATION_NEW: 'automation-new',
  AUTOMATION_STUDIO: 'automation-studio',
  AUTOMATION_ACTIVE: 'automation-active',
  IMPORT_KEY: 'import-key',
  IMPORT_PICK: 'import-pick',
  IMPORT_REPORT: 'import-report',
  AUTHORIZE_CLI: 'authorize-cli',
  AUTHORIZE_MCP: 'authorize-mcp',
  SETUP: 'setup',
  SETUP_SENDING: 'setup-sending',
  LOGS: 'logs',
  LOG: 'log',
  TEAM: 'team',
  TEAM_INVITE: 'team-invite',
  TWO_FACTOR: 'two-factor',
  TWO_FACTOR_SETUP: 'two-factor-setup',
  SECURITY: 'security',
  EMAIL_SCHEDULED: 'email-scheduled',
  DOMAIN_TRACKING: 'domain-tracking',
  TEMPLATE_VERSIONS: 'template-versions',
  PROPERTIES: 'properties',
  PROPERTY_NEW: 'property-new',
  TOPICS: 'topics',
  TOPIC_NEW: 'topic-new',
  EVENTS: 'events',
  EVENT_SEND: 'event-send',
  AUTOMATION_RUNS: 'automation-runs',
  AUTOMATION_RUN: 'automation-run',
  API_KEY_ENROLL: 'api-key-enroll',
  USAGE: 'usage',
  API_KEY_LIST: 'api-key-list',
  API_KEY_REVOKE: 'api-key-revoke',
  SERVER_SETTINGS: 'server-settings',
  EMAILS_TEST: 'emails-test',
  EMAILS_TEST_ONLY: 'emails-test-only',
  EMAIL_TEST: 'email-test',
  ASK: 'ask',
  ASK_ANSWER: 'ask-answer',
  ASK_CHANGE: 'ask-change',
  ASK_FILE: 'ask-file',
  UNSUBSCRIBE_ASK: 'unsubscribe-ask',
  UNSUBSCRIBE_DONE: 'unsubscribe-done',
  UNSUBSCRIBE_TOPICS: 'unsubscribe-topics',
  EMAIL_SEND_TOPIC: 'email-send-topic',
  EMAIL_TOPIC: 'email-topic',
  AUTOMATION_EMAIL_STEP: 'automation-email-step',
  INBOXES: 'inboxes',
  INBOX_ADD: 'inbox-add',
  INBOX: 'inbox',
  THREAD: 'thread',
  INBOX_AGENT: 'inbox-agent',
  THREAD_DRAFT: 'thread-draft',
}

export const DOCS_SCENE_MARKS: DocsSceneMarks = {
  ADD_DOMAIN: 'add-domain',
  CREATE_SUBMIT: 'create-submit',
  CREATE_FIELDS: 'create-fields',
  DNS_RECORDS: 'dns-records',
  CHECK_DOMAIN: 'check-domain',
  CREATE_KEY: 'create-key',
  CREATE_KEY_FIELDS: 'create-key-fields',
  CREATE_KEY_SUBMIT: 'create-key-submit',
  COPY_SECRET: 'copy-secret',
  SEND_EMAIL: 'send-email',
  EMAIL_KIND: 'email-kind',
  EMAIL_EVENTS: 'email-events',
  RECEIVED_LIST: 'received-list',
  RECEIVED_FACTS: 'received-facts',
  RECEIVED_FILES: 'received-files',
  RECEIVED_DELETE: 'delete-received',
  SUPPRESS_ADDRESS: 'suppress-address',
  SUPPRESSED_LIST: 'suppressed-list',
  ADD_WEBHOOK: 'add-webhook',
  WEBHOOK_DELIVERIES: 'webhook-deliveries',
  NEW_TEMPLATE: 'new-template',
  TEST_TEMPLATE: 'test-template',
  PUBLISH_TEMPLATE: 'publish-template',
  NEW_AUDIENCE: 'new-audience',
  ADD_CONTACT: 'add-contact',
  NEW_BROADCAST: 'new-broadcast',
  TEST_BROADCAST: 'test-broadcast',
  SEND_BROADCAST: 'send-broadcast',
  CREATE_AUTOMATION: 'create-automation',
  TEST_AUTOMATION: 'test-automation',
  PUBLISH_AUTOMATION: 'publish-automation',
  AUTOMATION_TOGGLE: 'automation-toggle',
  IMPORT_LOOK: 'import-look',
  IMPORT_START: 'import-start',
  IMPORT_REPORT: 'import-report',
  AUTHORIZE_ACCESS: 'authorize-access',
  AUTHORIZE_ALLOW: 'authorize-allow',
  SETUP_FIELDS: 'setup-fields',
  SETUP_SUBMIT: 'setup-submit',
  SERVER_SENDING: 'server-sending',
  LOGS_LIST: 'logs-list',
  LOG_REASON: 'log-reason',
  INVITE: 'invite',
  INVITE_SUBMIT: 'invite-submit',
  TWO_FACTOR_ON: 'two-factor-on',
  TWO_FACTOR_SETUP: 'two-factor-setup',
  TWO_FACTOR_CONFIRM: 'two-factor-confirm',
  REQUIRE_TWO_FACTOR: 'require-two-factor',
  MOVE_EMAIL: 'move-email',
  CANCEL_EMAIL: 'cancel-email',
  OPEN_TRACKING: 'open-tracking',
  CLICK_TRACKING: 'click-tracking',
  TEMPLATE_VERSIONS: 'template-versions',
  RESTORE_TEMPLATE_VERSION: 'restore-template-version',
  NEW_PROPERTY: 'new-property',
  NEW_TOPIC: 'new-topic',
  SEND_EVENT: 'send-event',
  SEND_EVENT_FIELDS: 'send-event-fields',
  SEND_EVENT_SUBMIT: 'send-event-submit',
  RUNS_LIST: 'runs-list',
  RUN_STEPS: 'run-steps',
  ENROLL_KEY_FIELDS: 'enroll-key-fields',
  ENROLL_KEY_SUBMIT: 'enroll-key-submit',
  USAGE_METERS: 'usage-meters',
  API_KEY_LIST: 'api-key-list',
  REVOKE_KEY: 'revoke-key',
  SERVER_SIGN_UPS: 'server-sign-ups',
  SERVER_LIMITS: 'server-limits',
  EMAIL_LIST: 'email-list',
  EMAIL_MODE: 'email-mode',
  TEST_EMAIL: 'test-email',
  ASK: 'ask',
  ASK_ANSWER: 'ask-answer',
  UNSUBSCRIBE_CONFIRM: 'unsubscribe-confirm',
  UNSUBSCRIBE_DONE: 'unsubscribe-done',
  UNSUBSCRIBE_REASON: 'unsubscribe-reason',
  UNSUBSCRIBE_AGAIN: 'unsubscribe-again',
  UNSUBSCRIBE_TOPICS: 'unsubscribe-topics',
  UNSUBSCRIBE_ALL: 'unsubscribe-all',
  EMAIL_TOPIC: 'email-topic',
  EMAIL_FACTS: 'email-facts',
  STEP_TOPIC: 'step-topic',
  NEW_INBOX: 'new-inbox',
  THREAD_LIST: 'thread-list',
  THREAD_SIDE: 'thread-side',
  THREAD_REPLY: 'reply',
  AGENT_INSTRUCTIONS: 'agent-instructions',
  AGENT_ACTIONS: 'agent-actions',
  SAVE_AGENT: 'save-agent',
  THREAD_DRAFT: 'thread-draft',
}

export const DOCS_SCENE_LABELS: Record<DocsScene, () => string> = {
  [DOCS_SCENES.DOMAINS]: () => m['docs.scenes.domains'](),
  [DOCS_SCENES.DOMAIN_ADD]: () => m['docs.scenes.domainAdd'](),
  [DOCS_SCENES.DOMAIN_PENDING]: () => m['docs.scenes.domainPending'](),
  [DOCS_SCENES.DOMAIN_VERIFIED]: () => m['docs.scenes.domainVerified'](),
  [DOCS_SCENES.API_KEYS]: () => m['docs.scenes.apiKeys'](),
  [DOCS_SCENES.API_KEY_CREATE]: () => m['docs.scenes.apiKeyCreate'](),
  [DOCS_SCENES.API_KEY_SHOWN]: () => m['docs.scenes.apiKeyShown'](),
  [DOCS_SCENES.API_KEY_TEST]: () => m['docs.scenes.apiKeyTest'](),
  [DOCS_SCENES.API_KEY_TEST_SHOWN]: () => m['docs.scenes.apiKeyTestShown'](),
  [DOCS_SCENES.EMAILS]: () => m['docs.scenes.emails'](),
  [DOCS_SCENES.EMAIL_SEND]: () => m['docs.scenes.emailSend'](),
  [DOCS_SCENES.EMAIL_SENT]: () => m['docs.scenes.emailSent'](),
  [DOCS_SCENES.RECEIVED]: () => m['docs.scenes.received'](),
  [DOCS_SCENES.RECEIVED_EMAIL]: () => m['docs.scenes.receivedEmail'](),
  [DOCS_SCENES.SUPPRESSED]: () => m['docs.scenes.suppressed'](),
  [DOCS_SCENES.SUPPRESSION_ADD]: () => m['docs.scenes.suppressionAdd'](),
  [DOCS_SCENES.SUPPRESSED_ADDED]: () => m['docs.scenes.suppressedAdded'](),
  [DOCS_SCENES.WEBHOOKS]: () => m['docs.scenes.webhooks'](),
  [DOCS_SCENES.WEBHOOK_ADD]: () => m['docs.scenes.webhookAdd'](),
  [DOCS_SCENES.WEBHOOK_SECRET]: () => m['docs.scenes.webhookSecret'](),
  [DOCS_SCENES.WEBHOOK_DELIVERIES]: () => m['docs.scenes.webhookDeliveries'](),
  [DOCS_SCENES.TEMPLATES]: () => m['docs.scenes.templates'](),
  [DOCS_SCENES.TEMPLATE_STUDIO]: () => m['docs.scenes.templateStudio'](),
  [DOCS_SCENES.AUDIENCES]: () => m['docs.scenes.audiences'](),
  [DOCS_SCENES.AUDIENCE]: () => m['docs.scenes.audience'](),
  [DOCS_SCENES.BROADCAST_NEW]: () => m['docs.scenes.broadcastNew'](),
  [DOCS_SCENES.BROADCAST_STUDIO]: () => m['docs.scenes.broadcastStudio'](),
  [DOCS_SCENES.AUTOMATIONS]: () => m['docs.scenes.automations'](),
  [DOCS_SCENES.AUTOMATION_NEW]: () => m['docs.scenes.automationNew'](),
  [DOCS_SCENES.AUTOMATION_STUDIO]: () => m['docs.scenes.automationStudio'](),
  [DOCS_SCENES.AUTOMATION_ACTIVE]: () => m['docs.scenes.automationActive'](),
  [DOCS_SCENES.IMPORT_KEY]: () => m['docs.scenes.importKey'](),
  [DOCS_SCENES.IMPORT_PICK]: () => m['docs.scenes.importPick'](),
  [DOCS_SCENES.IMPORT_REPORT]: () => m['docs.scenes.importReport'](),
  [DOCS_SCENES.AUTHORIZE_CLI]: () => m['docs.scenes.authorizeCli'](),
  [DOCS_SCENES.AUTHORIZE_MCP]: () => m['docs.scenes.authorizeMcp'](),
  [DOCS_SCENES.SETUP]: () => m['docs.scenes.setup'](),
  [DOCS_SCENES.SETUP_SENDING]: () => m['docs.scenes.setupSending'](),
  [DOCS_SCENES.LOGS]: () => m['docs.scenes.logs'](),
  [DOCS_SCENES.LOG]: () => m['docs.scenes.log'](),
  [DOCS_SCENES.TEAM]: () => m['docs.scenes.team'](),
  [DOCS_SCENES.TEAM_INVITE]: () => m['docs.scenes.teamInvite'](),
  [DOCS_SCENES.TWO_FACTOR]: () => m['docs.scenes.twoFactor'](),
  [DOCS_SCENES.TWO_FACTOR_SETUP]: () => m['docs.scenes.twoFactorSetup'](),
  [DOCS_SCENES.SECURITY]: () => m['docs.scenes.security'](),
  [DOCS_SCENES.EMAIL_SCHEDULED]: () => m['docs.scenes.emailScheduled'](),
  [DOCS_SCENES.DOMAIN_TRACKING]: () => m['docs.scenes.domainTracking'](),
  [DOCS_SCENES.TEMPLATE_VERSIONS]: () => m['docs.scenes.templateVersions'](),
  [DOCS_SCENES.PROPERTIES]: () => m['docs.scenes.properties'](),
  [DOCS_SCENES.PROPERTY_NEW]: () => m['docs.scenes.propertyNew'](),
  [DOCS_SCENES.TOPICS]: () => m['docs.scenes.topics'](),
  [DOCS_SCENES.TOPIC_NEW]: () => m['docs.scenes.topicNew'](),
  [DOCS_SCENES.EVENTS]: () => m['docs.scenes.events'](),
  [DOCS_SCENES.EVENT_SEND]: () => m['docs.scenes.eventSend'](),
  [DOCS_SCENES.AUTOMATION_RUNS]: () => m['docs.scenes.automationRuns'](),
  [DOCS_SCENES.AUTOMATION_RUN]: () => m['docs.scenes.automationRun'](),
  [DOCS_SCENES.API_KEY_ENROLL]: () => m['docs.scenes.apiKeyEnroll'](),
  [DOCS_SCENES.USAGE]: () => m['docs.scenes.usage'](),
  [DOCS_SCENES.API_KEY_LIST]: () => m['docs.scenes.apiKeyList'](),
  [DOCS_SCENES.API_KEY_REVOKE]: () => m['docs.scenes.apiKeyRevoke'](),
  [DOCS_SCENES.SERVER_SETTINGS]: () => m['docs.scenes.serverSettings'](),
  [DOCS_SCENES.EMAILS_TEST]: () => m['docs.scenes.emailsTest'](),
  [DOCS_SCENES.EMAILS_TEST_ONLY]: () => m['docs.scenes.emailsTestOnly'](),
  [DOCS_SCENES.EMAIL_TEST]: () => m['docs.scenes.emailTest'](),
  [DOCS_SCENES.ASK]: () => m['docs.scenes.ask'](),
  [DOCS_SCENES.ASK_ANSWER]: () => m['docs.scenes.askAnswer'](),
  [DOCS_SCENES.ASK_CHANGE]: () => m['docs.scenes.askChange'](),
  [DOCS_SCENES.ASK_FILE]: () => m['docs.scenes.askFile'](),
  [DOCS_SCENES.UNSUBSCRIBE_ASK]: () => m['docs.scenes.unsubscribeAsk'](),
  [DOCS_SCENES.UNSUBSCRIBE_DONE]: () => m['docs.scenes.unsubscribeDone'](),
  [DOCS_SCENES.UNSUBSCRIBE_TOPICS]: () => m['docs.scenes.unsubscribeTopics'](),
  [DOCS_SCENES.EMAIL_SEND_TOPIC]: () => m['docs.scenes.emailSendTopic'](),
  [DOCS_SCENES.EMAIL_TOPIC]: () => m['docs.scenes.emailTopic'](),
  [DOCS_SCENES.AUTOMATION_EMAIL_STEP]: () => m['docs.scenes.automationEmailStep'](),
  [DOCS_SCENES.INBOXES]: () => m['docs.scenes.inboxes'](),
  [DOCS_SCENES.INBOX_ADD]: () => m['docs.scenes.inboxAdd'](),
  [DOCS_SCENES.INBOX]: () => m['docs.scenes.inbox'](),
  [DOCS_SCENES.THREAD]: () => m['docs.scenes.thread'](),
  [DOCS_SCENES.INBOX_AGENT]: () => m['docs.scenes.inboxAgent'](),
  [DOCS_SCENES.THREAD_DRAFT]: () => m['docs.scenes.threadDraft'](),
}

export const DOCS_SCENE_DOMAIN: string = 'mail.example.com'

export const DOCS_SCENE_FIELD_VALUES: Record<string, string> = { domain: DOCS_SCENE_DOMAIN }

export const DOCS_SCENE_KEY_NAME: string = 'Production server'

export const DOCS_SCENE_TEST_KEY_NAME: string = 'Local tests'

export const DOCS_SCENE_REVOKED_KEY_ID: string = 'key_07'

export const DOCS_SCENE_EMAIL_SUBJECT: string = 'Confirm your new address'

export const DOCS_SCENE_EMAIL_VALUES: Record<string, string> = {
  from: 'Acme <hello@mail.example.com>',
  to: 'grace@example.com',
  subject: DOCS_SCENE_EMAIL_SUBJECT,
  text: 'Follow the link below to confirm your new address.',
}

export const DOCS_SCENE_SUPPRESSED_EMAIL: string = 'ada@example.com'

export const DOCS_SCENE_SUPPRESSION_VALUES: Record<string, string> = {
  email: DOCS_SCENE_SUPPRESSED_EMAIL,
}

export const DOCS_SCENE_SUPPRESSED_ID: string = 'sup_06'

export const DOCS_SCENE_BROADCAST_NAME: string = 'December product update'

export const DOCS_SCENE_RESEND_KEY: string = 're_example_key_0000'

export const DOCS_SCENE_INVITED_EMAIL: string = 'margaret@example.net'

export const DOCS_SCENE_TOPIC_NAME: string = 'Weekly digest'

export const DOCS_SCENE_TOPIC_DESCRIPTION: string = 'The best of the week, every Friday.'

export const DOCS_SCENE_TOPIC_VALUES: Record<string, string> = {
  name: DOCS_SCENE_TOPIC_NAME,
  description: DOCS_SCENE_TOPIC_DESCRIPTION,
}

export const DOCS_SCENE_TOPIC_ID: string = 'top_04'

export const DOCS_SCENE_TOPIC_CREATED_AT: string = '2026-11-27T09:30:00.000Z'

export const DOCS_SCENE_TOPIC_FACT: string = 'topic'

export const DOCS_SCENE_TOPIC_EMAIL_SUBJECT: string = 'This week at Acme'

export const DOCS_SCENE_TOPIC_EMAIL_TEXT: string = 'The best of the week, in one email.'

export const DOCS_SCENE_PROPERTY_VALUES: Record<string, string> = {
  key: 'company',
  fallback: 'your company',
}

export const DOCS_SCENE_RESEND_KEY_NAME: string = 'Billing service'

export const DOCS_SCENE_RUN_COUNT: number = 3

export const DOCS_SCENE_SENT_FACT: string = 'sent'

export const DOCS_SCENE_TO_FACT: string = 'to'

export const DOCS_SCENE_SUBJECT_FACT: string = 'subject'

export const DOCS_SCENE_TEST_EMAIL_SUBJECT: string = 'Your receipt'

export const DOCS_SCENE_CLI_PARTY: DashboardOauthParty = {
  client: `${PRODUCT_NAME} CLI on ada-laptop`,
  redirectHost: '',
  local: true,
  app: false,
}

export const DOCS_SCENE_MCP_PARTY: DashboardOauthParty = {
  client: 'Claude Code',
  redirectHost: '',
  local: true,
  app: false,
}

export const DOCS_SCENE_SETUP_VALUES: DashboardSetupValues = {
  code: 'k7qm-2xvd-9b4t',
  company: 'Acme',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'correct-horse-battery-7',
}

export const DOCS_SCENE_ASK_CHANGE_QUESTION: string =
  'Make a key for the marketing site that can only send'

export const DOCS_SCENE_ASK_FILE_QUESTION: string = 'Add the people in this file to Newsletter'

export const DOCS_SCENE_ASK_FILE_ANSWER: string =
  'Your file has three people. This adds each of them as a contact in Newsletter.'

export const DOCS_SCENE_ASK_FILE: DashboardAskFileNote = { name: 'customers.csv', size: 118 }

export const DOCS_SCENE_ASK_FILE_ROWS: Record<string, unknown>[] = [
  { email: 'ada@example.com', firstName: 'Ada', lastName: 'Lovelace', audienceIds: ['aud_01'] },
  { email: 'grace@example.com', firstName: 'Grace', lastName: 'Hopper', audienceIds: ['aud_01'] },
  { email: 'alan@example.com', firstName: 'Alan', lastName: 'Turing', audienceIds: ['aud_01'] },
]

export const DOCS_SCENE_ASK_QUESTION_ID: string = 'question'

export const DOCS_SCENE_ASK_ANSWER_ID: string = 'answer'

export const DOCS_SCENE_PAUSED_ROW: number = 2

export const DOCS_SCENE_LIST_ROWS: number = 4

export const DOCS_SCENE_DELIVERY_ROWS: number = 3

export const DOCS_SCENE_FACT_COLUMNS: number = 2

export const DOCS_SCENE_EVENT_TIME: string = '25 Nov 2026, 14:02'

export const DOCS_SCENE_VALUE_COLUMN: string = 'value'

export const DOCS_WALKTHROUGH_CLASS: string = 'bg-border grid gap-px border'

export const DOCS_WALKTHROUGH_STAGE_CLASS: string = 'p-3 sm:p-5'

export const DOCS_WALKTHROUGH_PLATE_CLASS: string = 'p-3 sm:px-6 sm:pb-6 sm:pt-14'

export const DOCS_WALKTHROUGH_PICTURE_CLASS: string =
  'min-w-0 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300'

export const DOCS_SCENE_WINDOW_CLASS: string = 'bg-background relative h-[320px] sm:h-[380px]'

export const DOCS_SCENE_PAGE_CLASS: string = 'px-5 py-6 md:px-6'

export const DOCS_SCENE_STUDIO_CLASS: string = 'flex h-[320px] flex-col sm:h-[380px]'

export const DOCS_SCENE_ASK_CLASS: string = 'flex h-[320px] flex-col sm:h-[380px]'

export const DOCS_SCENE_ASK_PANEL_CLASS: string = 'min-h-0 flex-1'

export const DOCS_SCENE_ASK_BAR_CLASS: string = 'border-t pl-2'

export const DOCS_SCENE_SIGN_IN_CLASS: string = 'flex justify-center px-6 py-8'

export const DOCS_SCENE_FORM_CLASS: string = 'flex flex-col gap-3'

export const DOCS_SCENE_BUTTONS_CLASS: string = 'flex gap-2'

export const DOCS_SCENE_WIDE_MARK_CLASS: string = 'flex flex-1'

export const DOCS_SCENE_FLOW_CLASS: string = 'relative h-full min-h-0'

export const DOCS_SCENE_KEY_ROW_CLASS: string = 'flex flex-wrap items-start gap-2'

export const DOCS_SCENE_KEY_FIELD_CLASS: string = 'w-full sm:w-64'

export const DOCS_SCENE_STACK_CLASS: string = 'grid min-h-[320px] sm:min-h-[380px]'

export const DOCS_SCENE_LAYER_CLASS: string = 'col-start-1 row-start-1 min-w-0'

export const DOCS_SCENE_SCRIM_CLASS: string =
  'z-10 col-start-1 row-start-1 flex min-w-0 items-start justify-center bg-black/40 px-4 py-6 sm:py-8'

export const DOCS_SCENE_DIALOG_CLASS: string = 'w-full max-w-[420px]'

export const DOCS_SCENE_SHEET_SCRIM_CLASS: string =
  'z-10 col-start-1 row-start-1 flex min-w-0 items-start justify-end bg-black/40 pl-8 sm:pl-12'

export const DOCS_SCENE_SHEET_CLASS: string =
  'bg-background shadow-overlay flex min-h-[320px] w-full min-w-0 flex-col border-l sm:min-h-[380px]'

export const DOCS_SCENE_SHEET_BAR_CLASS: string =
  'flex h-12 shrink-0 items-center justify-between gap-2 border-b pl-4 pr-2'

export const DOCS_SCENE_SHEET_TITLE_CLASS: string = 'min-w-0 truncate text-sm font-semibold'

export const DOCS_SCENE_SHEET_BODY_CLASS: string = 'flex flex-1 flex-col gap-5 p-4'

export const DOCS_SCENE_VERSIONS_LIST_CLASS: string =
  'shrink-0 border-b p-1.5 sm:w-56 sm:border-b-0 sm:border-r'

export const DOCS_SCENE_VERSIONS_SIDE_CLASS: string = 'flex min-h-0 min-w-0 flex-1 flex-col'

export const DOCS_SCENE_VERSIONS_PREVIEW_CLASS: string = 'min-h-40 flex-1'

export const DOCS_SCENE_VERSIONS_HINT_CLASS: string =
  'text-muted-foreground text-caption min-w-0 flex-1 basis-40'

export const DOCS_SCENE_RUNS_CLASS: string = 'grid grid-cols-1 gap-3 px-5 py-5'

export const DOCS_SCENE_RUN_HEAD_CLASS: string = 'flex flex-wrap items-center gap-2'

export const DOCS_SCENE_WIDE_DIALOG_CLASS: string = 'w-full max-w-[560px]'

export const DOCS_WALKTHROUGH_MARK_CLASS: string = 'relative inline-flex min-w-0 max-w-full'

export const DOCS_WALKTHROUGH_BLOCK_MARK_CLASS: string = 'flex w-full flex-col'

export const DOCS_SCENE_MARK_SELECTOR: string = '[data-docs-mark]'

export const DOCS_SCENE_SCROLL_MARGIN: number = 20

export const DOCS_SCENE_TALL_START: number = 0.5

export const DOCS_WALKTHROUGH_RING_CLASS: string =
  'border-foreground pointer-events-none absolute -inset-[5px] rounded-xl border-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-90 motion-safe:duration-300'

export const DOCS_WALKTHROUGH_BADGE_CLASS: string =
  'bg-foreground text-background pointer-events-none absolute -right-3 -top-3 z-10 grid size-5 place-items-center font-mono text-[11px] font-medium tabular-nums motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-50 motion-safe:duration-300'

export const DOCS_SENDINGS_SINCE: DashboardServerSendingBlocked = {
  [DASHBOARD_SERVER_SENDINGS.CLOUDFLARE]: SITE_SERVER_CLOUDFLARE_VERSION,
  [DASHBOARD_SERVER_SENDINGS.SES]: SITE_SERVER_AMAZON_SES_VERSION,
}

export const docsSendingBlocked = (): DashboardServerSendingBlocked =>
  Object.fromEntries(
    Object.entries(DOCS_SENDINGS_SINCE)
      .filter(([, since]) => !siteServerHas(since))
      .map(([way]) => [way, m['docs.scenes.sendingSoon']()]),
  )
