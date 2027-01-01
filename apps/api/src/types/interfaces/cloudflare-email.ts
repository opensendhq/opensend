import type {
  DashboardDomainRecordRow,
  DashboardDomainRow,
  DashboardEmailRow,
  DashboardPlatformLinkRow,
  DashboardPorts,
  DashboardStore,
  DashboardSuppression,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardRecentMap,
  DashboardSendReport,
  DashboardSendTrace,
  DashboardServicePause,
  DashboardServiceSends,
  DashboardTurns,
  DashboardTurnstile,
} from '#api/types/interfaces/dashboard-service-link'
import type {
  CloudflareEmailAsk,
  CloudflareEmailMethod,
  CloudflareEmailReceiving,
} from '#api/types/types/cloudflare-email'
import type { cloudflareRecord } from '#api/lib/dashboard/cloudflare-email-shapes'
import type { DashboardBytes } from '#api/types/types/dashboard-images'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'
import type { z } from 'zod'

export interface CloudflareEmailMethods {
  GET: 'GET'
  POST: 'POST'
  PUT: 'PUT'
  PATCH: 'PATCH'
  DELETE: 'DELETE'
}

export interface CloudflareEmailPermissions {
  ZONE: string
  ZONE_SETTINGS: string
  ROUTING_RULES: string
  SENDING: string
  WORKERS: string
}

export interface CloudflareEmailCodes {
  TOKEN_REFUSED: 'token_refused'
  GLOBAL_KEY: 'global_key'
  PLACE_REFUSED: 'place_refused'
  NOT_ALLOWED: 'not_allowed'
  ADDRESS_UNSAFE: 'address_unsafe'
  NO_ANSWER: 'no_answer'
  NO_ZONE: 'no_zone'
  NO_ZONES: 'no_zones'
  ZONE_WAITING: 'zone_waiting'
  NO_SENDER: 'no_sender'
  NOT_HELD: 'not_held'
  NOT_BULK: 'not_bulk'
  THROTTLED: 'throttled'
  REQUESTS: 'requests'
  MISWRITTEN: 'miswritten'
  FILE_UNREACHED: 'file_unreached'
  FILES_TOO_LARGE: 'files_too_large'
  NOT_PUBLIC: 'not_public'
  ADDRESS_ROUTED: 'address_routed'
  ADDRESS_HELD: 'address_held'
  ADDRESS_LONG: 'address_long'
  RELAY_SPREADING: 'relay_spreading'
  EVENTS_TAKEN: 'events_taken'
  OTHER_ACCOUNT: 'other_account'
}

export interface CloudflareEmailReceivings {
  ALL: 'all'
  LISTED: 'listed'
}

export interface CloudflareEmailMarkNames {
  MADE: 'made'
  HEARD: 'heard'
  ROUTED: 'routed'
}

export interface CloudflareEmailDnsStatuses {
  READY: 'ready'
  UNCONFIGURED: 'unconfigured'
  UNLOCKED: 'unlocked'
  MISCONFIGURED: 'misconfigured'
}

export interface CloudflareEmailReputations {
  HEALTHY: 'healthy'
  WARNING: 'warning'
  AT_RISK: 'at_risk'
  SUSPENDED: 'suspended'
}

export interface CloudflareEmailEvents {
  DELIVERED: 'cf.email.sending.message.delivered'
  DEFERRED: 'cf.email.sending.message.deferred'
  BOUNCED: 'cf.email.sending.message.bounced'
  FAILED: 'cf.email.sending.message.failed'
  REJECTED: 'cf.email.sending.message.rejected'
  COMPLAINED: 'cf.email.sending.message.complained'
}

export interface CloudflareEmailSuppressionReasons {
  MANUAL: 'manual'
  COMPLAINT: 'complaint'
  HARD_BOUNCE: 'hard_bounce'
  SOFT_BOUNCE: 'soft_bounce'
  POLICY: 'policy'
}

export interface CloudflareEmailListedOutcomes {
  PROCESSED: 'processed'
  SKIPPED: 'skipped'
  INVALID: 'invalid'
  ERROR: 'error'
}

export interface CloudflareEmailListedOne {
  email: string
  id: string
  status: string
  error: string
}

export interface CloudflareEmailDomainDetails {
  waiting: string
  verifiedOnly: string
  suspended: string
  unheard: string
  listed: string
  shared: string
  gone: string
  stops: string
  refuses: string
  ownSpf: string
  elsewhere: string
  routingOff: string
  zoneOff: string
  missing: string
  unled: string
}

export interface CloudflareEmailRequest {
  method: CloudflareEmailMethod
  path: string
  needs: string
  query?: Record<string, string>
  body?: unknown
  form?: FormData
  alone?: boolean
  mail?: boolean
  timeoutMs?: number
  reasons?: Record<string, string>
}

export interface CloudflareEmailAnswer {
  status: number
  result: unknown
  info: Record<string, unknown>
}

export interface CloudflareEmailFailureOptions {
  status: number | null
  code: string
  message: string
  retryAfter: number | null
}

export interface CloudflareEmailFailureFacts extends CloudflareEmailFailureOptions {
  unreachable: boolean
  unknown: boolean
}

export interface CloudflareEmailClientOptions {
  token: string
  baseUrl?: string | null
  fetcher?: DashboardPlatformFetch
  timeoutMs?: number
}

export interface DashboardCloudflareEmailOptions {
  fetcher?: DashboardPlatformFetch
}

export interface DashboardCloudflareEmailTools {
  now: DashboardPorts['now']
  hash: DashboardPorts['hash']
  lookup: DashboardPorts['lookup']
  wait: DashboardPorts['sleep']
}

export interface CloudflareEmailZone {
  id: string
  name: string
  status: string
  accountId: string
  accountName: string
}

export interface CloudflareEmailZoneMemo {
  at: number
  zone: CloudflareEmailZone | null
}

export interface CloudflareEmailPlace {
  accountId: string
  zoneId: string
  tag: string
}

export interface CloudflareEmailMarks {
  made: boolean
  heard: boolean
  receiving: CloudflareEmailReceiving | null
  routed: boolean
}

export interface CloudflareEmailSender {
  place: CloudflareEmailPlace
  marks: CloudflareEmailMarks
}

export interface CloudflareEmailLetterAt {
  workspaceId: string
  letterId: string | null
}

export interface CloudflareEmailHanding extends CloudflareEmailLetterAt {
  trace: DashboardSendTrace
  domain: string
  waits: boolean
  asked: boolean
}

export interface CloudflareEmailLeft {
  workspaceId: string
  letterId: string
}

export interface CloudflareEmailNote {
  workspaceId: string
  id: string
  at: number
  about?: string
}

export interface CloudflareEmailCandidate extends CloudflareEmailLetterAt {
  told: string | null
}

export interface CloudflareEmailAnswered extends CloudflareEmailCandidate {
  trace: DashboardSendTrace
  at: number
}

export interface CloudflareEmailReport {
  domain: string
  messageId: string
  report: DashboardSendReport
  isLast: boolean
}

export interface CloudflareEmailReported extends CloudflareEmailReport {
  homes: DashboardDomainRow[]
  isWhole: boolean
}

export interface CloudflareEmailRowsFound {
  named: CloudflareEmailAnswered | null
  letters: CloudflareEmailAnswered[]
  doubts: CloudflareEmailAnswered[]
}

export interface CloudflareEmailFound {
  email: DashboardEmailRow | null
  letter: CloudflareEmailLetterAt | null
}

export interface CloudflareEmailHeld {
  tag: string
  made: boolean
  stops: boolean
}

export interface CloudflareEmailTokenOptions {
  accounts?: readonly string[]
  fetcher?: DashboardPlatformFetch
}

export interface CloudflareEmailRecordGroup {
  group: string
  zoneName: string
  domain: string
}

export interface CloudflareEmailPolicyFound {
  found: string[] | null
  made: boolean
}

export interface CloudflareEmailSendingState {
  settled: boolean
  records: DashboardDomainRecordRow[]
  problems: string[]
  refuses: boolean
}

export interface CloudflareEmailReceivingRecords {
  records: z.output<typeof cloudflareRecord>[]
  missing: z.output<typeof cloudflareRecord>[] | null
  ownSpf: boolean
}

export interface CloudflareEmailStanding {
  open: boolean
  detail: string
}

export interface CloudflareEmailReceivingNow {
  receiving: CloudflareEmailReceiving | null
  leads: boolean
  relay: string | null
}

export interface CloudflareEmailSenderAsk {
  madeHere: boolean
  makes: boolean
}

export interface CloudflareEmailDomainFacts {
  sending: CloudflareEmailSendingState
  receiving: CloudflareEmailReceivingState
  told: CloudflareEmailHeard
  account: CloudflareEmailAccountState
}

export interface CloudflareEmailMailHosts {
  ours: boolean
  others: boolean
  seen: boolean
}

export interface CloudflareEmailHomes {
  homes: readonly string[]
  wanted: readonly string[]
  isNew: (address: string) => boolean
}

export interface CloudflareEmailReceivingPlace {
  zoneId: string
  receiving: CloudflareEmailReceiving
}

export interface CloudflareEmailRouted {
  apex: boolean
  routed: boolean
}

export interface CloudflareEmailReceivingState {
  receiving: CloudflareEmailReceiving | null
  routed: boolean
  records: DashboardDomainRecordRow[]
  details: string[]
}

export interface CloudflareEmailRulesKept {
  taken: string[]
  failed: CloudflareEmailRuleFailure[]
}

export interface CloudflareEmailRuleFailure {
  address: string
  reason: string
}

export interface CloudflareEmailReceivingSet extends CloudflareEmailRulesKept {
  receiving: CloudflareEmailReceiving
}

export interface CloudflareEmailLooks {
  at: Map<string, number>
  doubted: Set<string>
  from: number
  running: Promise<void> | null
}

export interface CloudflareEmailHeard {
  heard: boolean
  detail: string
}

export interface CloudflareEmailAccountState {
  verifiedOnly: boolean
  suspended: boolean
}

export interface CloudflareRelay {
  script: string
  queueId: string
}

export interface CloudflareRelayMemo {
  at: number
  relay: CloudflareRelay
}

export interface CloudflareRelayFacts {
  from: string
  to: string
}

export interface CloudflareRelayDelivery {
  headers: Headers
  read: () => Promise<DashboardBytes | null>
}

export interface CloudflareRelayBody {
  bytes: DashboardBytes | null
  refused: DashboardPlatformOutcome
}

export interface CloudflareRelayAnswer {
  outcome: DashboardPlatformOutcome
  again: number[]
}

export interface CloudflareEmailCatchAll {
  ours: boolean
  free: boolean
  relay: string | null
}

export interface CloudflareEmailRule {
  id: string
  address: string
  ours: boolean
  enabled: boolean
}

export interface CloudflareEmailWireAddress {
  address: string
  name?: string
}

export interface CloudflareEmailWireFile {
  filename: string
  type: string
  content: string
  disposition: string
  content_id?: string
}

export interface CloudflareEmailLetter {
  from: CloudflareEmailWireAddress
  to: CloudflareEmailWireAddress[]
  cc?: CloudflareEmailWireAddress[]
  bcc?: CloudflareEmailWireAddress[]
  reply_to?: CloudflareEmailWireAddress
  subject: string
  text?: string
  html?: string
  headers?: Record<string, string>
  attachments?: CloudflareEmailWireFile[]
}

export interface CloudflareEmailListed {
  accounts: string[]
  names: string[]
}

export interface CloudflareEmailListSource {
  accountId: string
  reason: string | null
}

export interface CloudflareEmailListPage {
  items: DashboardSuppression[]
  next: string | null
}

export interface CloudflareEmailMailSender {
  workspaceId: string
  sender: CloudflareEmailSender
}

export interface CloudflareEmailHeadersRead {
  headers: Record<string, string>
  refused: string | null
}

export interface DashboardCloudflareEmail {
  ask: CloudflareEmailAsk
  tools: DashboardCloudflareEmailTools
  store: DashboardStore
  address: string | null
  ready: (workspaceId: string) => Promise<void>
  linkOf: (workspaceId: string) => Promise<DashboardPlatformLinkRow | null>
  noted: (workspaceId: string, refusal: string | null) => Promise<void>
  relaySecret: () => Promise<string>
  zoneOf: (domain: string, fresh?: boolean) => Promise<CloudflareEmailZone | null>
  senderOf: (workspaceId: string, domain: string) => Promise<CloudflareEmailSender | null>
  senderNoted: (row: DashboardDomainRow, sender: CloudflareEmailSender | null) => void
  marksOf: (row: DashboardDomainRow) => CloudflareEmailMarks
  domainTurn: DashboardTurns
  relayTurn: DashboardTurns
  sendersBegun: Map<string, number>
  addressNoted: (address: string, isKept: boolean) => void
  addressIsNew: (address: string) => boolean
  pausedFor: (accountId: string, handing: CloudflareEmailHanding) => string | null
  pause: (accountId: string, pause: DashboardServicePause) => void
  sends: DashboardServiceSends
  answers: DashboardRecentMap<CloudflareEmailAnswered>
  answersFrom: () => number
  reportTurn: DashboardTurns
  mailTurn: DashboardTurnstile
  listTurn: (accountId: string) => Promise<void>
  relayDue: (accountId: string) => boolean
  relayNoted: (accountId: string, relay: CloudflareRelay | null) => void
  relayOf: (accountId: string) => CloudflareRelay | null
  looks: CloudflareEmailLooks
  release: (workspaceId: string) => Promise<void>
}

export interface DashboardCloudflareEmailDeps {
  store: DashboardStore
  ports: DashboardPorts
  cloudflare: DashboardCloudflareEmail | null
}
