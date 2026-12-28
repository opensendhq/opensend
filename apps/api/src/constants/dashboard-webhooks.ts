import { DASHBOARD_INBOX_EVENT_SAMPLES } from '#api/constants/dashboard-inbox-samples'
import {
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_USER_AGENT_HEADER,
} from '#api/constants/dashboard'
import { DASHBOARD_RUN_STATUSES } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_OBJECTS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { PRODUCT_NAME, PRODUCT_SLUG } from '#api/constants/product-config'
import type { DashboardWebhookEvent } from '#api/types/types/dashboard-sets'

export const DASHBOARD_WEBHOOK_TIMEOUT_MS: number = 5_000

export const DASHBOARD_WEBHOOK_LANES: number = 5

export const DASHBOARD_WEBHOOKS_PER_ROUND: number = 200

export const DASHBOARD_WEBHOOK_ROUNDS_PER_TICK: number = 5

export const DASHBOARD_WEBHOOK_TICK_MS: number = 30_000

export const DASHBOARD_WEBHOOK_LEASE_MS: number = 120_000

export const DASHBOARD_WEBHOOK_LOG_SCOPE: string = 'webhooks'

export const DASHBOARD_WEBHOOK_BACKOFF_MS: readonly number[] = [
  60_000, 300_000, 1_800_000, 7_200_000, 28_800_000,
]

export const DASHBOARD_WEBHOOK_SIGNATURE_HEADER: string = `${PRODUCT_SLUG}-signature`

export const DASHBOARD_WEBHOOK_EVENT_HEADER: string = `${PRODUCT_SLUG}-event`

export const DASHBOARD_WEBHOOK_DELIVERY_HEADER: string = `${PRODUCT_SLUG}-delivery`

export const DASHBOARD_WEBHOOK_AGENT: string = `${PRODUCT_NAME}-Webhooks/1`

export const DASHBOARD_WEBHOOK_SHARED_HEADERS: Record<string, string> = {
  [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE,
  [DASHBOARD_USER_AGENT_HEADER]: DASHBOARD_WEBHOOK_AGENT,
}

export const DASHBOARD_WEBHOOK_SIGNATURE_VERSION: string = 'v1'

export const DASHBOARD_WEBHOOK_SIGN: HmacImportParams = { name: 'HMAC', hash: 'SHA-256' }

export const DASHBOARD_WEBHOOK_SIGN_USES: KeyUsage[] = ['sign']

export const DASHBOARD_WEBHOOK_OK_MIN: number = 200

export const DASHBOARD_WEBHOOK_OK_MAX: number = 299

export const DASHBOARD_WEBHOOK_ERROR_MAX: number = 200

export const DASHBOARD_WEBHOOK_TOLD_MAX: number = 100

export const DASHBOARD_WEBHOOK_MS_PER_SECOND: number = 1000

export const DASHBOARD_WEBHOOK_UNREACHED: string = 'The endpoint did not answer.'

export const DASHBOARD_WEBHOOK_SECRET_UNREADABLE: string =
  'The signing secret of this endpoint can no longer be read, so nothing was sent. Add the endpoint again for a new secret.'

export const DASHBOARD_PLATFORM_WEBHOOK_EVENTS: Record<string, DashboardWebhookEvent> = {
  'email.sent': DASHBOARD_WEBHOOK_EVENTS.EMAIL_SENT,
  'email.delivered': DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED,
  'email.delivery_delayed': DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED,
  'email.bounced': DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED,
  'email.complained': DASHBOARD_WEBHOOK_EVENTS.EMAIL_COMPLAINED,
  'email.opened': DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED,
  'email.clicked': DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED,
  'email.failed': DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
  'email.suppressed': DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
}

export const DASHBOARD_WEBHOOK_SAMPLE: Record<string, unknown> = {
  emailId: 'em_test',
  from: 'Acme <hello@mail.example.com>',
  to: ['ada@example.com'],
  subject: 'A test event',
  test: true,
}

export const DASHBOARD_WEBHOOK_CONTACT_EVENTS: readonly DashboardWebhookEvent[] = [
  DASHBOARD_WEBHOOK_EVENTS.CONTACT_CREATED,
  DASHBOARD_WEBHOOK_EVENTS.CONTACT_UPDATED,
  DASHBOARD_WEBHOOK_EVENTS.CONTACT_DELETED,
]

export const DASHBOARD_WEBHOOK_TOPIC_EVENTS: readonly DashboardWebhookEvent[] = [
  DASHBOARD_WEBHOOK_EVENTS.TOPIC_CREATED,
  DASHBOARD_WEBHOOK_EVENTS.TOPIC_UPDATED,
  DASHBOARD_WEBHOOK_EVENTS.TOPIC_DELETED,
]

export const DASHBOARD_WEBHOOK_DOMAIN_EVENTS: readonly DashboardWebhookEvent[] = [
  DASHBOARD_WEBHOOK_EVENTS.DOMAIN_CREATED,
  DASHBOARD_WEBHOOK_EVENTS.DOMAIN_UPDATED,
  DASHBOARD_WEBHOOK_EVENTS.DOMAIN_DELETED,
]

export const DASHBOARD_WEBHOOK_SUPPRESSION_EVENTS: readonly DashboardWebhookEvent[] = [
  DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED,
  DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_REMOVED,
]

export const DASHBOARD_WEBHOOK_INBOX_EVENTS: readonly DashboardWebhookEvent[] = [
  DASHBOARD_WEBHOOK_EVENTS.INBOX_CREATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_UPDATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_DELETED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_CREATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_FOLDER_UPDATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_LABELS_UPDATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_ASSIGNED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_UNASSIGNED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_SENT,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_CREATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_UPDATED,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_SENT,
  DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_DELETED,
]

export const DASHBOARD_WEBHOOK_SAMPLE_TIME: string = '2026-12-12T09:00:00.000Z'

export const DASHBOARD_WEBHOOK_CONTACT_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.CONTACT,
  id: 'con_test',
  email: 'ada@example.com',
  firstName: 'Ada',
  lastName: 'Lovelace',
  status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
  unsubscribedAt: null,
  unsubscribeReason: null,
  properties: { plan: 'pro' },
  audienceIds: ['aud_test'],
  topics: {},
  createdAt: DASHBOARD_WEBHOOK_SAMPLE_TIME,
  updatedAt: DASHBOARD_WEBHOOK_SAMPLE_TIME,
  test: true,
}

export const DASHBOARD_WEBHOOK_TOPICS_SAMPLE: Record<string, unknown> = {
  id: 'con_test',
  email: 'ada@example.com',
  topics: [{ id: 'top_test', subscription: 'opt_out' }],
  test: true,
}

export const DASHBOARD_WEBHOOK_TOPIC_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.TOPIC,
  id: 'top_test',
  name: 'Product news',
  description: 'What is new, once a month.',
  defaultSubscription: 'opt_in',
  visibility: 'public',
  subscription: null,
  createdAt: DASHBOARD_WEBHOOK_SAMPLE_TIME,
  updatedAt: DASHBOARD_WEBHOOK_SAMPLE_TIME,
  test: true,
}

export const DASHBOARD_WEBHOOK_RUN_SAMPLE: Record<string, unknown> = {
  automationId: 'auto_test',
  automation: 'Welcome',
  runId: 'run_test',
  email: 'ada@example.com',
  contactId: 'con_test',
  source: 'user.signed_up',
  status: DASHBOARD_RUN_STATUSES.RUNNING,
  reason: null,
  test: true,
}

export const DASHBOARD_WEBHOOK_STEP_SAMPLE: Record<string, unknown> = {
  automationId: 'auto_test',
  automation: 'Welcome',
  runId: 'run_test',
  stepId: 'tell_crm',
  step: 'Tell the CRM',
  email: 'ada@example.com',
  contactId: 'con_test',
  source: 'user.signed_up',
  data: { plan: 'pro' },
  test: true,
}

export const DASHBOARD_WEBHOOK_DOMAIN_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.DOMAIN,
  id: 'dom_test',
  name: 'mail.example.com',
  status: 'verified',
  region: 'eu-west-1',
  openTracking: true,
  clickTracking: false,
  records: [
    {
      id: 'dkim',
      type: 'TXT',
      host: 'resend._domainkey.mail',
      value: 'p=MIGfMA0GCSqGSIb3DQEB',
      priority: null,
      ttl: 'Auto',
      status: 'verified',
    },
  ],
  events: [],
  createdAt: DASHBOARD_WEBHOOK_SAMPLE_TIME,
  test: true,
}

export const DASHBOARD_WEBHOOK_SUPPRESSION_SAMPLE: Record<string, unknown> = {
  object: DASHBOARD_OBJECTS.SUPPRESSION,
  id: 'sup_test',
  email: 'ada@example.com',
  reason: 'bounce',
  detail: 'The mailbox does not exist.',
  removable: true,
  createdAt: DASHBOARD_WEBHOOK_SAMPLE_TIME,
  test: true,
}

export const DASHBOARD_WEBHOOK_SAMPLES: Partial<
  Record<DashboardWebhookEvent, Record<string, unknown>>
> = {
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_CREATED]: DASHBOARD_WEBHOOK_CONTACT_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_UPDATED]: DASHBOARD_WEBHOOK_CONTACT_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_DELETED]: DASHBOARD_WEBHOOK_CONTACT_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_TOPICS_UPDATED]: DASHBOARD_WEBHOOK_TOPICS_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.TOPIC_CREATED]: DASHBOARD_WEBHOOK_TOPIC_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.TOPIC_UPDATED]: DASHBOARD_WEBHOOK_TOPIC_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.TOPIC_DELETED]: DASHBOARD_WEBHOOK_TOPIC_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_ENTERED]: DASHBOARD_WEBHOOK_RUN_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_FINISHED]: DASHBOARD_WEBHOOK_RUN_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_STEP]: DASHBOARD_WEBHOOK_STEP_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.DOMAIN_CREATED]: DASHBOARD_WEBHOOK_DOMAIN_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.DOMAIN_UPDATED]: DASHBOARD_WEBHOOK_DOMAIN_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.DOMAIN_DELETED]: DASHBOARD_WEBHOOK_DOMAIN_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED]: DASHBOARD_WEBHOOK_SUPPRESSION_SAMPLE,
  [DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_REMOVED]: DASHBOARD_WEBHOOK_SUPPRESSION_SAMPLE,
  ...DASHBOARD_INBOX_EVENT_SAMPLES,
}

export const DASHBOARD_WEBHOOK_PROTOCOL: string = 'https:'

export const DASHBOARD_WEBHOOK_HOST_DOT: string = '.'

export const DASHBOARD_WEBHOOK_PRIVATE_HOST: RegExp =
  /^(?:\d{1,3}(?:\.\d{1,3}){3}|\[.*\]|[^.]*|.*\.(?:localhost|localdomain|local|internal|intranet|private|lan|home|corp|arpa))\.*$/

export const DASHBOARD_WEBHOOK_SVIX_ID_HEADER: string = 'svix-id'

export const DASHBOARD_WEBHOOK_SVIX_TIME_HEADER: string = 'svix-timestamp'

export const DASHBOARD_WEBHOOK_SVIX_SIGNATURE_HEADER: string = 'svix-signature'

export const DASHBOARD_WEBHOOK_SVIX_SECRET: RegExp = /^whsec_[A-Za-z0-9+/]{16,200}={0,2}$/

export const DASHBOARD_WEBHOOK_RESEND_TYPES: Partial<Record<DashboardWebhookEvent, string>> = {
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED]: 'email.delivery_delayed',
}

export const DASHBOARD_WEBHOOK_SECRET_NATIVE_MESSAGE: string =
  'secret: only an endpoint in the `resend` format takes a secret of your own.'
