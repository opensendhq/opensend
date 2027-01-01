import type {
  DashboardPlatformLinkRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardDomainLooksKept } from '#api/types/interfaces/dashboard-domain-looks'
import type { DashboardPlatformHook } from '#api/types/interfaces/dashboard-platform'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'
import type { DashboardDomainStatus } from '#api/types/types/dashboard-sets'
import type {
  OpenEmailAsk,
  OpenEmailMethod,
  OpenEmailSuppressionKind,
} from '#api/types/types/open-email'

export interface OpenEmailMethods {
  GET: 'GET'
  POST: 'POST'
  PUT: 'PUT'
  PATCH: 'PATCH'
  DELETE: 'DELETE'
}

export interface OpenEmailEvents {
  EMAIL_SUBMITTED: 'email.submitted'
  EMAIL_RELAYED: 'email.relayed'
  EMAIL_FAILED: 'email.failed'
  EMAIL_BOUNCED: 'email.bounced'
  EMAIL_COMPLAINED: 'email.complained'
}

export interface OpenEmailRecipientStatuses {
  DELIVERED: 'delivered'
  QUEUED: 'queued'
  FILTERED: 'filtered'
  FAILED: 'failed'
}

export interface OpenEmailFailReasons {
  REJECTED: 'rejected'
  SUPPRESSED: 'suppressed'
  CONTENT_LOST: 'content_lost'
  EXPIRED: 'expired'
}

export interface OpenEmailCodes {
  UNAUTHORIZED: 'unauthorized'
  VALIDATION_FAILED: 'validation_failed'
  RATE_LIMITED: 'rate_limited'
  SENDING_PAUSED: 'sending_paused'
  DOMAIN_NOT_VERIFIED: 'domain_not_verified'
  DOMAIN_HAS_ROUTES: 'domain_has_routes'
  DOMAIN_HAS_PATTERNS: 'domain_has_patterns'
  DOMAIN_IS_ALIAS_TARGET: 'domain_is_alias_target'
  DOMAIN_HAS_HOSTNAMES: 'domain_has_hostnames'
  ADDRESS_TAKEN: 'address_taken'
  PATTERN_EXISTS: 'pattern_exists'
  LIST_NAME_TAKEN: 'list_name_taken'
  NOT_FOUND: 'not_found'
  CATCH_ALL_TAKEN: 'catch_all_taken'
  SENDER_TAKEN: 'sender_taken'
  NO_SENDER: 'no_sender'
  NOT_ACCOUNT_KEY: 'not_account_key'
  KEY_SCOPED: 'key_scoped'
  ADDRESS_UNSAFE: 'address_unsafe'
  FILE_UNREACHED: 'file_unreached'
  FILES_TOO_LARGE: 'files_too_large'
  NOT_CLAIMED: 'not_claimed'
  MX_UNSEEN: 'mx_unseen'
  LIST_FULL: 'list_full'
  INVALID_PATTERN: 'invalid_pattern'
  RECIPIENT_NOT_PERMITTED: 'recipient_not_permitted'
  NOT_HELD: 'not_held'
  COMPLAINT_KEPT: 'complaint_kept'
}

export interface OpenEmailDomainDetails {
  ownership: string
  sending: string
  sandbox: string
  disabled: string
  paused: string
  unheard: string
  crowded: string
  onlyReceives: string
}

export interface OpenEmailSuppressionKinds {
  MANUAL: 'manual'
  COMPLAINT: 'complaint'
  BOUNCE: 'bounce'
}

export interface OpenEmailRequest {
  method: OpenEmailMethod
  path: string
  query?: Record<string, string>
  headers?: Record<string, string>
  body?: unknown
  timeoutMs?: number
}

export interface OpenEmailAnswer {
  status: number
  body: unknown
}

export interface OpenEmailFailureOptions {
  status: number | null
  code: string
  message: string
  retryAfter: number | null
  body: Record<string, unknown>
}

export interface OpenEmailFailureFacts {
  status: number | null
  code: string
  message: string
  retryAfter: number | null
  unreachable: boolean
  body: Record<string, unknown>
}

export interface OpenEmailClientOptions {
  key: string
  baseUrl?: string | null
  fetcher?: DashboardPlatformFetch
  timeoutMs?: number
}

export interface DashboardOpenEmailOptions {
  fetcher?: DashboardPlatformFetch
}

export interface DashboardOpenEmailTools {
  now: DashboardPorts['now']
  secret: DashboardPorts['secret']
  hash: DashboardPorts['hash']
  lookup: DashboardPorts['lookup']
  wait: DashboardPorts['sleep']
}

export interface OpenEmailAccountFacts {
  id: string
  verificationToken: string | null
  sandbox: boolean
  hold: string | null
}

export interface OpenEmailAccountMemo {
  at: number
  held: OpenEmailAccountFacts
}

export interface OpenEmailDomainState {
  status: DashboardDomainStatus
  detail: string
}

export interface OpenEmailHooks {
  events: string
  inbound: string
  secret: string
}

export interface DashboardOpenEmail {
  ask: OpenEmailAsk
  tools: DashboardOpenEmailTools
  accountId: (workspaceId: string) => Promise<string>
  account: (workspaceId: string) => Promise<OpenEmailAccountFacts>
  linkOf: (workspaceId: string) => Promise<DashboardPlatformLinkRow | null>
  hooksFor: (workspaceId: string) => Promise<OpenEmailHooks>
  hookOf: (workspaceId: string) => Promise<DashboardPlatformHook | null>
  hooksNoted: (workspaceId: string, refusal: string | null) => Promise<void>
  senderOf: (workspaceId: string, domain: string) => Promise<string | null>
  senderNoted: (workspaceId: string, domain: string, mailboxId: string | null) => void
  heldUntil: (mailboxId: string) => number
  hold: (mailboxId: string, until: number) => void
  hooksDue: (mailboxId: string) => boolean
  hooksFresh: (mailboxId: string) => boolean
  hooksHeard: (mailboxId: string) => void
  legsNoted: (deliveryId: string, failed: OpenEmailRefusedLeg[]) => void
  legRefusal: (deliveryId: string, recipient: string) => string | null
  looks: DashboardDomainLooksKept
  release: (workspaceId: string) => Promise<void>
}

export interface OpenEmailRefusedLeg {
  address: string
  error?: string
}

export interface OpenEmailAddress {
  email: string
  name?: string
}

export interface OpenEmailAttachment {
  filename: string
  content: string
  contentType?: string
  contentId?: string
}

export interface OpenEmailLetter {
  from: OpenEmailAddress
  to: OpenEmailAddress[]
  cc?: OpenEmailAddress[]
  bcc?: OpenEmailAddress[]
  replyTo?: OpenEmailAddress[]
  subject: string
  text?: string
  html?: string
  headers?: Record<string, string>
  inReplyTo?: string
  references?: string[]
  attachments?: OpenEmailAttachment[]
  autoSubmitted?: string
}

export interface OpenEmailHeadersRead {
  custom: Record<string, string>
  inReplyTo: string
  references: string[]
}

export interface OpenEmailSenderSetup {
  mailboxId: string
  refusal: string | null
}

export interface DashboardOpenEmailDeps {
  store: DashboardStore
  ports: DashboardPorts
  openEmail: DashboardOpenEmail | null
}

export interface OpenEmailMailSender {
  workspaceId: string
  mailboxId: string
}

export interface OpenEmailLeg {
  deliveryId: string
  recipient: string
}

export interface OpenEmailSuppressionRef {
  kind: OpenEmailSuppressionKind
  address: string
}
