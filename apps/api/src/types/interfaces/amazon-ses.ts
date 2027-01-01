import type {
  DashboardDomainRecordRow,
  DashboardDomainRow,
  DashboardPlatformLinkRow,
  DashboardPorts,
  DashboardServiceRoom,
  DashboardStore,
  DashboardSuppression,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardLetterFile } from '#api/types/interfaces/dashboard-letters'
import type {
  DashboardServiceSends,
  DashboardTurnstile,
} from '#api/types/interfaces/dashboard-service-link'
import type { AmazonSesNothing } from '#api/types/types/amazon-ses'
import type { AwsAsk } from '#api/types/types/aws'
import type { DashboardBytes } from '#api/types/types/dashboard-images'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'
import type {
  DashboardDomainRecordType,
  DashboardDomainStatus,
  DashboardPlatformOutcome,
  DashboardSuppressionReason,
} from '#api/types/types/dashboard-sets'

export interface AmazonSesCodes {
  NO_SENDER: 'no_sender'
  NOT_HELD: 'not_held'
  RATE: 'rate'
  QUOTA: 'quota'
  FILE_UNREACHED: 'file_unreached'
  FILES_TOO_LARGE: 'files_too_large'
  HEADERS_MANY: 'headers_many'
  BUCKET_TAKEN: 'bucket_taken'
  NO_ACCOUNT: 'no_account'
}

export interface AmazonSesMarks {
  MADE: 'made'
  PROVED: 'proved'
  GIVEN: 'given'
}

export interface AmazonSesDkimStatuses {
  PENDING: 'PENDING'
  SUCCESS: 'SUCCESS'
  FAILED: 'FAILED'
  TEMPORARY_FAILURE: 'TEMPORARY_FAILURE'
  NOT_STARTED: 'NOT_STARTED'
}

export interface AmazonSesEventTypes {
  SEND: 'Send'
  REJECT: 'Reject'
  BOUNCE: 'Bounce'
  COMPLAINT: 'Complaint'
  DELIVERY: 'Delivery'
  OPEN: 'Open'
  CLICK: 'Click'
  DELAY: 'DeliveryDelay'
}

export interface AmazonSesRecordIds {
  DKIM: 'dkim'
  BOUNCE_MX: 'bounce-mx'
  BOUNCE_TXT: 'bounce-txt'
  DMARC: 'dmarc'
  RECEIVING: 'receiving'
}

export interface AmazonSesDomainDetails {
  waiting: string
  proxied: string
  checking: string
  lost: string
  suspended: string
  paused: string
  probation: string
  sandbox: string
  mixedMx: string
  unanswered: string
  unreached: string
}

export interface AmazonSesTenantSuppression {
  SuppressedReasons: string[]
  SuppressionScope: string
}

export interface AmazonSesShared {
  accountId: string
  name: string
  topicArn: string
  queueUrl: string
}

export interface AmazonSesReceiving {
  bucket: string
  ruleSet: string
}

export interface AmazonSesKeyChecked {
  problem: string | null
  accountId: string | null
}

export interface AmazonSesPlace {
  region: string
  accountId: string
  domain: string
}

export interface AmazonSesDkim {
  origin: string
  signing: boolean
  status: string
  tokens: string[]
  zone: string
}

export interface AmazonSesMailFrom {
  domain: string
  status: string
}

export interface AmazonSesIdentity {
  ours: boolean
  made: boolean
  verified: boolean
  forwarding: boolean
  dkim: AmazonSesDkim
  mailFrom: AmazonSesMailFrom
}

export interface AmazonSesRule {
  name: string
  enabled: boolean
  scans: boolean
  recipients: string[]
  bucket: string
  prefix: string
  topicArn: string
}

export interface AmazonSesRuleSet {
  name: string
  rules: AmazonSesRule[]
}

export interface AmazonSesArrival {
  receiving: boolean
  detail: string
}

export interface AmazonSesClaim {
  shared: AmazonSesShared
  place: AmazonSesPlace
  found: AmazonSesIdentity
}

export interface AmazonSesDomainState {
  status: DashboardDomainStatus
  details: string[]
}

export interface AmazonSesRecordWanted {
  id: string
  type: DashboardDomainRecordType
  name: string
  value: string
}

export interface AmazonSesRecordsTold {
  records: DashboardDomainRecordRow[]
  details: string[]
}

export interface AmazonSesRecordsAsked extends AmazonSesRecordsTold {
  unknown: AmazonSesRecordWanted[]
}

export interface AmazonSesRecordsRead extends AmazonSesRecordsTold {
  seen: boolean
  proxied: boolean
}

export interface AmazonSesAccount {
  at: number
  suspended: boolean
  probation: boolean
  production: boolean
  dayMax: number
  daySent: number
  rate: number
}

export interface AmazonSesPaceState {
  at: number
  account: AmazonSesAccount | null
  asking: Promise<AmazonSesAccount | null> | null
  askedAt: number
  shut: string | null
  sent: number
  next: number
  until: number
}

export interface AmazonSesPace {
  account: (fresh?: boolean) => Promise<AmazonSesAccount | null>
  reaches: () => Promise<boolean>
  turn: (recipients: number) => Promise<boolean>
  room: () => Promise<DashboardServiceRoom>
  lanes: () => Promise<number>
  hold: (until: number) => void
  heldUntil: () => number
}

export interface AmazonSesWireText {
  Data: string
  Charset: string
}

export interface AmazonSesWireHeader {
  Name: string
  Value: string
}

export interface AmazonSesWireFile {
  FileName: string
  RawContent: string
  ContentTransferEncoding: string
  ContentDisposition: string
  ContentType?: string
  ContentId?: string
}

export interface AmazonSesWireBody {
  Text?: AmazonSesWireText
  Html?: AmazonSesWireText
}

export interface AmazonSesWireSimple {
  Subject: AmazonSesWireText
  Body: AmazonSesWireBody
  Headers?: AmazonSesWireHeader[]
  Attachments?: AmazonSesWireFile[]
}

export interface AmazonSesWireContent {
  Simple: AmazonSesWireSimple
}

export interface AmazonSesWireDestination {
  ToAddresses: string[]
  CcAddresses?: string[]
  BccAddresses?: string[]
}

export interface AmazonSesWireTracking {
  OpenTrackingEnabled: string
  ClickTrackingEnabled: string
}

export interface AmazonSesWireOverrides {
  Tracking: AmazonSesWireTracking
}

export interface AmazonSesLetter {
  FromEmailAddress: string
  Destination: AmazonSesWireDestination
  ReplyToAddresses?: string[]
  Content: AmazonSesWireContent
  EmailTags?: AmazonSesWireHeader[]
  ConfigurationSetName?: string
  TenantName?: string
  ConfigurationOverrides?: AmazonSesWireOverrides
}

export interface AmazonSesShownFiles {
  html: string | null
  files: DashboardLetterFile[]
}

export interface AmazonSesHeadersRead {
  headers: AmazonSesWireHeader[]
  refused: string | null
}

export interface AmazonSesPause {
  at: number
  asking: Promise<boolean>
}

export interface AmazonSesHanding {
  letterId: string | null
  workspaceId: string | null
  sender: string
  waits: boolean
  isBroadcast: boolean
}

export interface AmazonSesHanded {
  result: DashboardTransportResult
  lost: boolean
}

export interface AmazonSesHappened {
  type: string
  at: string
  recipients: string[]
  detail: string
  listed: DashboardSuppressionReason | null
}

export interface AmazonSesListedChange {
  at: number
  entry: DashboardSuppression | null
}

export interface AmazonSesListed {
  at: number
  lasted: number
  asking: Promise<void> | null
  entries: DashboardSuppression[]
  changed: Map<string, AmazonSesListedChange>
}

export interface AmazonSesHome {
  to: string
  workspaceId: string
  domain: string
}

export interface AmazonSesHomes {
  homes: AmazonSesHome[]
  isAwaited: boolean
}

export interface AmazonSesStored {
  key: string
  bytes: DashboardBytes
}

export interface AmazonSesQueueMessage {
  id: string
  handle: string
  body: string
  taken: number
}

export interface AmazonSesQueueTold {
  message: AmazonSesQueueMessage
  told: unknown
}

export interface AmazonSesQueueOutcome {
  message: AmazonSesQueueMessage
  outcome: DashboardPlatformOutcome
}

export interface AmazonSesQueueFlow {
  lanes: number
  queueUrl: string
  setupFrom: number
  setupRefused: string
  deleteRefused: string
  deleteRefusedAt: number
  trouble: string
  looking: Promise<void> | null
  looksAt: number
  looksFrom: number
}

export interface DashboardAmazonSesOptions {
  fetcher?: DashboardPlatformFetch
}

export interface DashboardAmazonSesTools {
  now: DashboardPorts['now']
  hash: DashboardPorts['hash']
  lookup: DashboardPorts['lookup']
  wait: DashboardPorts['sleep']
}

export interface AmazonSesSetupKept {
  url: string | null
  until: number
}

export interface AmazonSesSetupRecords {
  Dkim: AmazonSesNothing
  MailFrom: AmazonSesNothing
  Dmarc: AmazonSesNothing
}

export interface AmazonSesPart {
  part: string
  gone: () => Promise<unknown>
}

export interface AmazonSesDns {
  answeredAt: number
}

export interface DashboardAmazonSes {
  ask: AwsAsk
  region: string
  receives: boolean
  tools: DashboardAmazonSesTools
  store: DashboardStore
  stem: () => Promise<string>
  shared: () => Promise<AmazonSesShared>
  receiving: () => Promise<AmazonSesReceiving>
  setupLost: () => void
  setupAged: () => void
  ready: (workspaceId: string) => Promise<void>
  repaired: (workspaceId: string) => Promise<boolean>
  linkOf: (workspaceId: string) => Promise<DashboardPlatformLinkRow | null>
  noted: (workspaceId: string, refusal: string | null) => Promise<void>
  isLinked: () => Promise<boolean>
  senderOf: (workspaceId: string, domain: string) => Promise<AmazonSesPlace | null>
  senderNoted: (row: DashboardDomainRow, place: AmazonSesPlace | null) => void
  pace: AmazonSesPace
  sends: DashboardServiceSends
  listed: Map<string, AmazonSesListed>
  pauses: Map<string, AmazonSesPause>
  looked: Map<string, number>
  doubted: Set<string>
  flow: AmazonSesQueueFlow
  dns: AmazonSesDns
  mailTurn: DashboardTurnstile
  release: (workspaceId: string) => Promise<void>
}

