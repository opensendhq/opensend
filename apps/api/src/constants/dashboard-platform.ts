import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_PLATFORM_OUTCOMES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import type {
  DashboardPlatformEvents,
  DashboardPlatformVerdictValues,
} from '#api/types/interfaces/dashboard-platform'
import type { DashboardMetricCounts } from '#api/types/types/dashboard'
import type {
  DashboardDomainStatus,
  DashboardEmailStatus,
  DashboardPlatformOutcome,
} from '#api/types/types/dashboard-sets'
import type { AddressRouteAction, ApiScope, SendStream, WebhookRetryPolicy } from '@repo/sdk'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

export const DASHBOARD_PLATFORM_LINK_ID: string = 'link'

export const DASHBOARD_PLATFORM_MAX_RETRIES: number = 1

export const DASHBOARD_PLATFORM_TIMEOUT_MS: number = 10_000

export const DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS: number = 60_000

export const DASHBOARD_PLATFORM_PROBE_TIMEOUT_MS: number = 5_000

export const DASHBOARD_PLATFORM_KEY_REFUSED_STATUSES: readonly number[] = [401, 403]

export const DASHBOARD_PLATFORM_DOMAIN_HINT: string = 'It may belong to another account.'

export const DASHBOARD_PLATFORM_PROVISION_RETRY_MS: number = 60_000

export const DASHBOARD_SERVICE_TURNS_WAITING: number = 1_000

export const DASHBOARD_PLATFORM_PROFILE_KEY: string = `${PRODUCT_SLUG}-profile:`

export const DASHBOARD_PLATFORM_WORKSPACE_KEY: string = `${PRODUCT_SLUG}-workspace:`

export const DASHBOARD_PLATFORM_PROFILE_PREFIX: string = 'prf_'

export const DASHBOARD_PLATFORM_KEY_KEY: string = `${PRODUCT_SLUG}-key:`

export const DASHBOARD_PLATFORM_SEND_KEY: string = `${PRODUCT_SLUG}-email:`

export const DASHBOARD_PLATFORM_KEY_REUSED: string = 'idempotency_key_reuse'

export const DASHBOARD_PLATFORM_HEADER_RESERVED: string = 'reserved_header'

export const DASHBOARD_PLATFORM_ALONE_KEY: string = '-alone'

export const DASHBOARD_PLATFORM_KEY_SCOPES: ApiScope[] = [
  'emails:send',
  'domains:read',
  'domains:write',
  'webhooks:read',
  'webhooks:write',
  'settings:read',
  'settings:write',
]

export const DASHBOARD_PLATFORM_STATISTICS_SCOPE: ApiScope = 'emails:read'

export const DASHBOARD_PLATFORM_OWNER_SCOPES: ApiScope[] = [
  'profiles:write',
  'keys:manage',
  ...DASHBOARD_PLATFORM_KEY_SCOPES,
  DASHBOARD_PLATFORM_STATISTICS_SCOPE,
]

export const DASHBOARD_PLATFORM_MISSING_SCOPE: string = 'insufficient_scope'

export const DASHBOARD_PLATFORM_FORBIDDEN_STATUS: number = 403

export const DASHBOARD_PLATFORM_RETRY_POLICY: WebhookRetryPolicy = 'extended'

export const DASHBOARD_PLATFORM_ROUTE_PATTERN: string = '*'

export const DASHBOARD_PLATFORM_ROUTE_ACTION: AddressRouteAction = 'webhook'

export const DASHBOARD_PLATFORM_ROUTE_TAKEN: string = 'route_pattern_taken'

export const DASHBOARD_PLATFORM_REFUSED_STATUSES: readonly number[] = [400, 401, 403, 404, 409, 422]

export const DASHBOARD_PLATFORM_CONFLICT_STATUS: number = 409

export const DASHBOARD_PLATFORM_MISSING_STATUS: number = 404

export const DASHBOARD_PLATFORM_UNREACHABLE: string = 'unreachable'

export const DASHBOARD_PLATFORM_WORKSPACES_FULL: string = 'workspace_allowance_reached'

export const DASHBOARD_PLATFORM_PROFILES_FULL: string = 'workspace_limit_reached'

export const DASHBOARD_PLATFORM_FULL_REFUSALS: readonly string[] = [
  DASHBOARD_PLATFORM_WORKSPACES_FULL,
  DASHBOARD_PLATFORM_PROFILES_FULL,
]

export const DASHBOARD_PLATFORM_LINK_REFUSALS: readonly string[] = [
  DASHBOARD_REFUSALS.PLATFORM_LINK_REFUSED,
  DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED,
  DASHBOARD_REFUSALS.PLATFORM_WORKSPACES_FULL,
]

export const DASHBOARD_PLATFORM_NO_ADDRESS: string = 'no_api_url'

export const DASHBOARD_PLATFORM_NO_SECRET: string = 'no_secret'

export const DASHBOARD_PLATFORM_LOCAL_REFUSALS: string[] = [
  DASHBOARD_PLATFORM_NO_SECRET,
  DASHBOARD_PLATFORM_NO_ADDRESS,
]

export const DASHBOARD_PLATFORM_HOOK_REFUSAL: string = 'events:'

export const DASHBOARD_PLATFORM_FAILURE_MAX: number = 300

export const DASHBOARD_PLATFORM_EVENT_LEASE_MS: number = 300_000

export const DASHBOARD_PLATFORM_TAG_EMAIL: string = `${PRODUCT_SLUG}_email`

export const DASHBOARD_PLATFORM_TAG_WORKSPACE: string = `${PRODUCT_SLUG}_workspace`

export const DASHBOARD_PLATFORM_TAG_LETTER: string = `${PRODUCT_SLUG}_system_mail`

export const DASHBOARD_PLATFORM_EVENT_EARLY_MS: number = 600_000

export const DASHBOARD_PLATFORM_STREAM: SendStream = 'transactional'

export const DASHBOARD_PLATFORM_BROADCAST_STREAM: SendStream = 'broadcast'

export const DASHBOARD_PLATFORM_EVENTS: DashboardPlatformEvents = {
  EMAIL_SENT: 'email.sent',
  EMAIL_DELIVERED: 'email.delivered',
  EMAIL_DELIVERY_DELAYED: 'email.delivery_delayed',
  EMAIL_BOUNCED: 'email.bounced',
  EMAIL_COMPLAINED: 'email.complained',
  EMAIL_FAILED: 'email.failed',
  EMAIL_SUPPRESSED: 'email.suppressed',
  EMAIL_OPENED: 'email.opened',
  EMAIL_CLICKED: 'email.clicked',
  DOMAIN_VERIFIED: 'domain.verified',
  DOMAIN_SENDING_CHANGED: 'domain.sending_changed',
  EMAIL_ROUTED: 'email.routed',
  SUPPRESSION_ADDED: 'suppression.added',
}

export const DASHBOARD_PLATFORM_EVENT_STATUSES: Record<string, DashboardEmailStatus> = {
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT]: DASHBOARD_EMAIL_STATUSES.SENT,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED]: DASHBOARD_EMAIL_STATUSES.DELIVERED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED]: DASHBOARD_EMAIL_STATUSES.DELAYED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED]: DASHBOARD_EMAIL_STATUSES.BOUNCED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED]: DASHBOARD_EMAIL_STATUSES.COMPLAINED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED]: DASHBOARD_EMAIL_STATUSES.FAILED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED]: DASHBOARD_EMAIL_STATUSES.FAILED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED]: DASHBOARD_EMAIL_STATUSES.OPENED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED]: DASHBOARD_EMAIL_STATUSES.CLICKED,
}

export const DASHBOARD_ENGAGED_STATUSES: DashboardEmailStatus[] = [
  DASHBOARD_EMAIL_STATUSES.OPENED,
  DASHBOARD_EMAIL_STATUSES.CLICKED,
]

export const DASHBOARD_PLATFORM_EVENT_METRICS: Record<string, keyof DashboardMetricCounts> = {
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED]: 'delivered',
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED]: 'bounced',
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED]: 'complained',
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED]: 'opened',
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED]: 'clicked',
}

export const DASHBOARD_SUPPRESSION_LOOKUP_MAX: number = 10

export const DASHBOARD_SUPPRESSION_FRESH_MS: number = 60_000

export const DASHBOARD_PLATFORM_DOMAIN_EVENTS: readonly string[] = [
  DASHBOARD_PLATFORM_EVENTS.DOMAIN_VERIFIED,
  DASHBOARD_PLATFORM_EVENTS.DOMAIN_SENDING_CHANGED,
]

export const DASHBOARD_EMAIL_STATUS_RANK: Record<DashboardEmailStatus, number> = {
  [DASHBOARD_EMAIL_STATUSES.SCHEDULED]: -1,
  [DASHBOARD_EMAIL_STATUSES.CANCELED]: 9,
  [DASHBOARD_EMAIL_STATUSES.QUEUED]: 0,
  [DASHBOARD_EMAIL_STATUSES.SENT]: 1,
  [DASHBOARD_EMAIL_STATUSES.DELAYED]: 2,
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: 3,
  [DASHBOARD_EMAIL_STATUSES.OPENED]: 4,
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: 5,
  [DASHBOARD_EMAIL_STATUSES.FAILED]: 6,
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: 7,
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: 8,
}

export const DASHBOARD_PLATFORM_SENT_STATUSES: Record<string, DashboardEmailStatus> = {
  queued: DASHBOARD_EMAIL_STATUSES.QUEUED,
  scheduled: DASHBOARD_EMAIL_STATUSES.SCHEDULED,
  sending: DASHBOARD_EMAIL_STATUSES.QUEUED,
  sent: DASHBOARD_EMAIL_STATUSES.SENT,
  partial: DASHBOARD_EMAIL_STATUSES.SENT,
  bounced: DASHBOARD_EMAIL_STATUSES.BOUNCED,
  cancelled: DASHBOARD_EMAIL_STATUSES.CANCELED,
  failed: DASHBOARD_EMAIL_STATUSES.FAILED,
}

export const DASHBOARD_PLATFORM_SENDING_STATUSES: Record<string, DashboardDomainStatus> = {
  verified: DASHBOARD_DOMAIN_STATUSES.VERIFIED,
  pending: DASHBOARD_DOMAIN_STATUSES.PENDING,
  unknown: DASHBOARD_DOMAIN_STATUSES.PENDING,
  failed: DASHBOARD_DOMAIN_STATUSES.FAILED,
}

export const DASHBOARD_PLATFORM_RECORD_FOUND: string = 'found'

export const DASHBOARD_PLATFORM_RECORD_TTL: string = 'Auto'

export const DASHBOARD_PLATFORM_APEX: string = '@'

export const DASHBOARD_PLATFORM_MAX_BYTES: number = 8 * 1024 * 1024

export const DASHBOARD_INBOUND_BODY_MAX: number = 262_144

export const DASHBOARD_INBOUND_HEADER_MAX: number = 1_000

export const DASHBOARD_INBOUND_FILES_MAX: number = 50

export const DASHBOARD_ADDRESS_AT: string = '@'

export const DASHBOARD_PLATFORM_VERDICTS: DashboardPlatformVerdictValues = {
  PASS: 'pass',
  FAIL: 'fail',
}

export const DASHBOARD_PLATFORM_OUTCOME_STATUS: Record<
  DashboardPlatformOutcome,
  ContentfulStatusCode
> = {
  [DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED]: 200,
  [DASHBOARD_PLATFORM_OUTCOMES.DUPLICATE]: 200,
  [DASHBOARD_PLATFORM_OUTCOMES.IGNORED]: 200,
  [DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED]: 401,
  [DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE]: 503,
  [DASHBOARD_PLATFORM_OUTCOMES.TOO_LARGE]: 413,
}

export const DASHBOARD_PLATFORM_LOG_SCOPE: string = 'dashboard-platform'

export const DASHBOARD_SEAL_VERSION: string = 'v1'

export const DASHBOARD_SEAL_SEPARATOR: string = '.'

export const DASHBOARD_SEAL_SALT: string = 'opensend:platform'

export const DASHBOARD_SEAL_INFO: string = 'platform-link'

export const DASHBOARD_SEAL_IV_BYTES: number = 12

export const DASHBOARD_SEAL_KEY_BITS: number = 256

export const DASHBOARD_SEAL_KDF: string = 'HKDF'

export const DASHBOARD_SEAL_CIPHER: string = 'AES-GCM'

export const DASHBOARD_SEAL_DERIVE: KeyUsage[] = ['deriveKey']

export const DASHBOARD_SEAL_USES: KeyUsage[] = ['encrypt', 'decrypt']

export const DASHBOARD_SEAL_HEX_PAIR: RegExp = /[0-9a-f]{2}/g

export const DASHBOARD_SEAL_MIN_SECRET: number = 32

export const DASHBOARD_SEAL_SIGN: HmacImportParams = { name: 'HMAC', hash: 'SHA-256' }

export const DASHBOARD_SEAL_SIGN_USES: KeyUsage[] = ['sign']

