import type {
  DashboardActorKind,
  DashboardBroadcastPauseReason,
  DashboardBroadcastStatus,
  DashboardCall,
  DashboardCollection,
  DashboardContactStatus,
  DashboardDnsType,
  DashboardDomainRecordType,
  DashboardDeliveryState,
  DashboardDomainStatus,
  DashboardEffect,
  DashboardEmailStatus,
  DashboardErrorCode,
  DashboardHttpMethod,
  DashboardIdPrefix,
  DashboardKeyAccessLevel,
  DashboardMode,
  DashboardLogOutcome,
  DashboardMemberRole,
  DashboardMemberStatus,
  DashboardMethodKind,
  DashboardNamespace,
  DashboardObjectName,
  DashboardBillingInterval,
  DashboardBotCheckOutcome,
  DashboardPlanId,
  DashboardPlanStart,
  DashboardPlatformLinkState,
  DashboardRefusal,
  DashboardRegion,
  DashboardScope,
  DashboardServiceId,
  DashboardServiceState,
  DashboardSignUp,
  DashboardSuppressionReason,
  DashboardTemplateLayout,
  DashboardTemplateStatus,
  DashboardWebhookEvent,
  DashboardWebhookFormat,
  DashboardWebhookStatus,
} from '#api/types/types/dashboard-sets'
import type { DashboardAskDocsRead, DashboardAskModel } from '#api/types/types/dashboard-ask'
import type { DashboardBillingEvent } from '#api/types/types/dashboard-notices'
import type { DashboardAiModel } from '#api/types/types/dashboard-automations'
import type { DashboardLocatorPort } from '#api/types/interfaces/dashboard-visits'
import type { DashboardActivityWay } from '#api/types/types/dashboard-activity'
import type { DashboardServerSending } from '#api/types/types/dashboard-host'
import type { DashboardSmtpHost } from '#api/types/interfaces/dashboard-host'
import type { DashboardDesign } from '#api/types/interfaces/dashboard-design'
import type { DashboardEmailOrigin } from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardBucket,
  DashboardFilesPort,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardDownload } from '#api/types/types/dashboard-images'
import type {
  DashboardFileFetch,
  DashboardInboundBodyCause,
  DashboardInboundDisposition,
  DashboardInboundFileCause,
  DashboardInboundFileState,
  DashboardSenderCheck,
} from '#api/types/types/dashboard-inbound'
import type { DashboardInboundRaw } from '#api/types/interfaces/dashboard-inbound'
import type { DashboardVaultPort } from '#api/types/interfaces/dashboard-imports'
import type { DashboardObjects } from '#api/types/interfaces/dashboard-sets'
import type { DashboardPlatform } from '#api/types/interfaces/dashboard-platform'
import type { AmazonSesKeyChecked } from '#api/types/interfaces/amazon-ses'
import type { AwsKey } from '#api/types/interfaces/aws'
import type { DashboardCloudflareEmail } from '#api/types/interfaces/cloudflare-email'
import type { DashboardOpenEmail } from '#api/types/interfaces/open-email'
import type { DashboardStatisticsPort } from '#api/types/interfaces/dashboard-statistics'
import type { DashboardRecipientOutcome } from '#api/types/types/dashboard-statistics'
import type { DashboardDnsPort } from '#api/types/interfaces/dashboard-dns'
import type { DashboardSystemMailCopy } from '#api/types/interfaces/dashboard-system-mail'
import type {
  DashboardBillingAlone,
  DashboardBillingTurn,
  DashboardDefer,
  DashboardFieldValue,
  DashboardLimitId,
  DashboardLiveActor,
  DashboardMonthCounts,
  DashboardRows,
  DashboardStoreKind,
} from '#api/types/types/dashboard'
import type {
  DashboardTopicChoice,
  DashboardUnsubscribeReason,
} from '#api/types/types/dashboard-people'
import type { TimeRange } from '#api/types/types/ranges'
import type { ExecutionContext } from 'hono'
import type { z, ZodTypeAny } from 'zod'
import type {
  DashboardToolHints,
  DashboardToolPreview,
  DashboardToolWording,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardTwoFactorPerson } from '#api/types/interfaces/dashboard-two-factor'
import type { DashboardTwoFactorCheck } from '#api/types/types/dashboard-two-factor'
import type { DashboardTopicalBody } from '#api/types/interfaces/dashboard-email-topics'
import type { DashboardSendAhead } from '#api/types/interfaces/dashboard-trips'

export interface DashboardRowName {
  id: string
  workspaceId: string
}

export interface DashboardRow {
  id: string
  workspaceId: string
  createdAt: number
  updatedAt: number
}

export interface DashboardEmailEventRow {
  type: DashboardEmailStatus
  at: number
  detail: string
}

export interface DashboardEmailAttachmentRow {
  filename: string
  contentType: string | null
  size: number | null
  contentId?: string
}

export interface DashboardEmailExtras {
  cc: string[]
  bcc: string[]
  replyTo: string | null
  headers: Record<string, string>
  tags: Record<string, string>
  attachments: DashboardEmailAttachmentRow[]
  scheduledAt: number | null
  templateId: string | null
  topicId: string | null
  automation: DashboardEmailOrigin | null
}

export interface DashboardEmailCount {
  at: number
  stretch?: string
}

export interface DashboardCountPlace extends DashboardEmailCount {
  limitId: DashboardLimitId
}

export interface DashboardStretch {
  id: string
  place: number
  limit: number
  rate: number
  count: number
}

export interface DashboardExtras {
  emails: number
  cost: number
}

export interface DashboardEmailRow extends DashboardRow, DashboardEmailExtras {
  from: string
  to: string[]
  subject: string
  html: string | null
  text: string | null
  status: DashboardEmailStatus
  mode: DashboardMode
  domain: string
  broadcastId: string | null
  providerId: string | null
  events: DashboardEmailEventRow[]
  countsLater?: boolean
  counted?: DashboardEmailCount
  bodyKey?: string | null
  marketing?: boolean
  outcomes?: Record<string, DashboardRecipientOutcome>
}

export interface DashboardEmailFile {
  filename: string
  content?: string
  path?: string
  contentType?: string
  contentId?: string
}

export interface DashboardIdempotencyRow extends DashboardRow {
  count: number
  fingerprint: string
  answer: string | null
}

export interface DashboardHousekeepingRule {
  collection: DashboardCollection
  ageMs: number
}

export interface DashboardLetterParts {
  html: string | null
  text: string | null
}

export interface DashboardEmailContent {
  subject: string
  html: string | null
  text: string | null
  templateId: string | null
  from: string
  replyTo: string | null
}

export interface DashboardBatchFault {
  code: string
  message: string
}

export interface DashboardBatchItem {
  index: number
  id: string | null
  status: DashboardEmailStatus | null
  mode: DashboardMode | null
  error: DashboardBatchFault | null
}

export interface DashboardBatchAnswer {
  object: DashboardObjects['LIST']
  data: DashboardBatchItem[]
  sent: number
  failed: number
}

export interface DashboardEmailReceipt {
  id: string
}

export interface DashboardSendingDomain {
  name: string
  openTracking: boolean
  clickTracking: boolean
}

export interface DashboardEmailDraft {
  letter: DashboardOutgoing
  domain: DashboardSendingDomain
  unsent: string | null
  written: DashboardTopicalBody
  held: boolean
  keepsListed?: boolean
}

export interface DashboardSandboxRunRow extends DashboardRow {
  dueAt: number | null
}

export interface DashboardSandboxStep {
  type: string
  detail: string
}

export interface DashboardSentRows {
  added: DashboardEmailRow[]
  lost: DashboardEmailRow[]
}

export interface DashboardSandboxStaged {
  letter: DashboardOutgoing
  result: DashboardTransportResult | null
}

export interface DashboardEmailMove {
  id: string
  type: string
  status: DashboardEmailStatus
  at: number
  detail: string
  recipients: number
  people?: readonly string[]
  first?: boolean
}

export interface DashboardSandboxName {
  name: string
  domain: string
}

export interface DashboardBatchDraft {
  index: number
  draft: DashboardEmailDraft
}

export interface DashboardBatchDrafts {
  drafts: DashboardBatchDraft[]
  refusals: DashboardBatchItem[]
}

export interface DashboardIdempotent<Answer> {
  replayed: Answer | null
  again: string | null
  keep: (answer: Answer) => Promise<void>
  doubt: (emailId: string) => Promise<void>
  drop: () => Promise<void>
  dedupe: string | null
}

export interface DashboardIdempotencyDoubt {
  doubted: string
}

export interface DashboardServiceReport {
  id: DashboardServiceId
  state: DashboardServiceState
}

export interface DashboardSuppression {
  id: string
  email: string
  reason: DashboardSuppressionReason
  detail: string | null
  removable: boolean
  createdAt: number
}

export interface DashboardSuppressionQuery {
  q?: string
  reason?: DashboardSuppressionReason
  limit: number
  cursor?: string
}

export interface DashboardSuppressionPage {
  items: DashboardSuppression[]
  hasMore: boolean
  next: string | null
}

export interface DashboardSuppressionNotAdded {
  email: string
  reason: string
}

export interface DashboardSuppressionsAdded {
  added: DashboardSuppression[]
  notAdded: DashboardSuppressionNotAdded[]
}

export interface DashboardSuppressionsTogether {
  most: number
  add: (workspaceId: string, emails: string[]) => Promise<DashboardSuppressionsAdded>
}

export interface DashboardSuppressionPort {
  tellsAdded: boolean
  pageMost: number
  closed?: () => Promise<string | null>
  list: (workspaceId: string, query: DashboardSuppressionQuery) => Promise<DashboardSuppressionPage>
  add: (workspaceId: string, email: string) => Promise<DashboardSuppression>
  together?: DashboardSuppressionsTogether
  get: (workspaceId: string, id: string) => Promise<DashboardSuppression>
  remove: (workspaceId: string, id: string) => Promise<void>
}

export interface DashboardSchedulingPort {
  cancel: (email: DashboardEmailRow) => Promise<DashboardTransportResult>
  move: (email: DashboardEmailRow, at: number) => Promise<DashboardTransportResult>
}

export interface DashboardBroadcastProgress {
  failed: number
  dueAt: number | null
  after: string | null
  going: string[][]
  aside: Record<string, number>
  pausedReason: DashboardBroadcastPauseReason | null
  pausedDetail: string
  failedDetail: string
  unverifiedSince?: number | null
}

export interface DashboardBroadcastRow extends DashboardRow, DashboardBroadcastProgress {
  name: string
  subject: string
  audienceId: string
  topicId: string | null
  status: DashboardBroadcastStatus
  scheduledAt: number | null
  sentAt: number | null
  recipients: number
  delivered: number
  from: string
  replyTo: string
  html: string | null
  text: string | null
  design: DashboardDesign | null
  openTracking: boolean
  clickTracking: boolean
}

export interface DashboardContactRow extends DashboardRow {
  email: string
  firstName: string
  lastName: string
  status: DashboardContactStatus
  unsubscribedAt: number | null
  unsubscribeReason?: DashboardUnsubscribeReason | null
  properties: Record<string, string | number | boolean>
  audienceIds: string[]
  topics: Record<string, DashboardTopicChoice>
}

export interface DashboardOutgoing {
  email: DashboardEmailRow
  headers: Record<string, string>
  files: DashboardEmailFile[]
  dedupe?: string
  bulk?: boolean
  drawn?: boolean
  once?: boolean
}

export interface DashboardAudienceRow extends DashboardRow {
  name: string
  contacts: number
  subscribed: number
  unsubscribed: number
}

export interface DashboardTemplateBody {
  subject: string
  html: string
  text: string | null
  from: string
  replyTo: string
  defaults: Record<string, string>
  design: DashboardDesign | null
}

export interface DashboardTemplateContent extends DashboardTemplateBody {
  at: number
}

export interface DashboardTemplateRow extends DashboardRow, DashboardTemplateBody {
  name: string
  alias: string
  status: DashboardTemplateStatus
  layout: DashboardTemplateLayout
  published: DashboardTemplateContent | null
  version: number
}

export interface DashboardTemplateVersionRow extends DashboardRow, DashboardTemplateBody {
  templateId: string
  version: number
  publishedAt: number
}

export interface DashboardDomainRecordRow {
  id: string
  type: DashboardDomainRecordType
  host: string
  value: string
  priority: number | null
  ttl: string
  status: DashboardDomainStatus
}

export interface DashboardDomainEventRow {
  id: string
  title: string
  at: number
  status: DashboardDomainStatus
  detail: string
}

export interface DashboardDomainRow extends DashboardRow {
  name: string
  status: DashboardDomainStatus
  region: DashboardRegion
  openTracking: boolean
  clickTracking: boolean
  platformDomainId: string | null
  platformRouteId: string | null
  records: DashboardDomainRecordRow[]
  events: DashboardDomainEventRow[]
}

export interface DashboardPlatformLinkRow extends DashboardRow {
  platformWorkspaceId: string | null
  keyId: string | null
  keyToken: string | null
  webhookId: string | null
  webhookSecret: string | null
  hookEvents?: string[] | null
  state: DashboardPlatformLinkState
  refusal: string | null
  attempts: number
}

export interface DashboardPlatformEventRow extends DashboardRow {
  type: string
  seen: number
  startedAt?: number
  done?: boolean
  about?: string
}

export interface DashboardInboundAttachment {
  filename: string
  mimeType: string
  size: number
  id?: string
  state?: DashboardInboundFileState
  key?: string | null
  link?: string | null
  expiresAt?: number | null
  attempts?: number
  contentId?: string | null
  disposition?: DashboardInboundDisposition | null
  cause?: DashboardInboundFileCause | null
}

export interface DashboardInboundRow extends DashboardRow {
  from: string
  fromName: string | null
  to: string
  subject: string
  text: string | null
  html: string | null
  truncated: boolean
  spam: boolean
  size: number
  domain: string
  messageId: string
  providerId: string
  attachments: DashboardInboundAttachment[]
  raw?: DashboardInboundRaw | null
  dueAt?: number | null
  bodyCause?: DashboardInboundBodyCause | null
  sealedLetter?: string | null
  senderCheck?: DashboardSenderCheck | null
  bodyKey?: string | null
}

export interface DashboardApiKeyRow extends DashboardRow {
  name: string
  access: DashboardKeyAccessLevel
  mode: DashboardMode
  hash: string
  preview: string
  lastUsedAt: number | null
  domainId: string | null
  domain: string | null
  expiresAt?: number | null
  personId?: string | null
}

export interface DashboardApiKeyReach {
  access: DashboardKeyAccessLevel
  domainId?: string
}

export interface DashboardWebhookRow extends DashboardRow {
  url: string
  events: DashboardWebhookEvent[]
  status: DashboardWebhookStatus
  format?: DashboardWebhookFormat
  secret: string
  lastDeliveryAt: number | null
  lastStatus: number | null
}

export interface DashboardWebhookDeliveryRow extends DashboardRow {
  webhookId: string
  eventId: string
  type: DashboardWebhookEvent
  body: string
  state: DashboardDeliveryState
  attempts: number
  status: number
  error: string
  nextAttemptAt: number | null
  lastAttemptAt: number | null
}

export interface DashboardPostResult {
  status: number
}

export interface DashboardReadResult {
  status: number
  body: string
  waitSeconds: number | null
}

export interface DashboardLogError {
  type: string
  code: string
  message: string
}

export interface DashboardLogDetails {
  error: DashboardLogError | null
  resourceObject: string | null
  resourceId: string | null
  tool: string | null
}

export interface DashboardLogRow extends DashboardRow, DashboardLogDetails {
  method: DashboardHttpMethod
  path: string
  status: number
  outcome: DashboardLogOutcome
  durationMs: number
  keyId: string | null
  mode: DashboardMode
  userAgent: string
  requestId: string
}

export interface DashboardMetricDayRow extends DashboardRow {
  day: string
  domain: string
  sent: number
  delivered: number
  opened: number
  clicked: number
  bounced: number
  complained: number
}

export interface DashboardPlanNext {
  planId: DashboardPlanId
  interval: DashboardBillingInterval
  startsAt: number
}

export interface DashboardPlanRow {
  id: string
  name: string
  renewsAt: number
  limits: Record<string, number>
  interval?: DashboardBillingInterval
  paidUntil?: number | null
  cancelsAt?: number | null
  next?: DashboardPlanNext | null
  held?: string | null
  owes?: boolean
  subscriptionId?: string
  toldAt?: number
}

export interface DashboardUnsubscribePageRow {
  title: string
  message: string
  button: string
  accent: string
  askReason: boolean
  showLogo: boolean
}

export interface DashboardPlan {
  id: string
  name: string
  limits: Record<string, number>
}

export interface DashboardPlanLimitsRead {
  limits: Record<string, number>
  unread: string[]
}

export interface DashboardPlanPrices {
  priceCents: number
  yearlyPriceCents: number
}

export interface DashboardPlanOffer extends DashboardPlan, DashboardPlanPrices {
  id: DashboardPlanId
  extraEmailCents: number | null
  aiPerDay: number
  aiStepsPerDay: number
}

export interface DashboardInvoice {
  id: string
  number: string
  createdAt: number
  amountCents: number
  currency: string
  paid: boolean
  product: string
}

export interface DashboardBillingAmount {
  cents: number
  currency: string
}

export interface DashboardBillingBalance {
  creditCents: number
  broughtCents: number
  movedCents: number
}

export interface DashboardBillingInvoice extends DashboardBillingBalance {
  id: string
  number: string
  product: string
  currency: string
  totalCents: number
  taxCents: number
  dueCents: number
  charged: DashboardBillingAmount | null
  extras: boolean
  paid: boolean
  open: boolean
  going: boolean
  nextTryAt: number | null
  endsFrom: number | null
  link: string | null
}

export interface DashboardBillingAhead extends DashboardBillingInvoice {
  extrasAt: number | null
}

export interface DashboardBillingCard {
  brand: string
  last4: string
  expiresAt: number
}

export interface DashboardBillingInvoices {
  plan: string | null
  extras: string | null
  told: string | null
  unpaid: string | null
  confirm: boolean
}

export interface DashboardBillingRefund extends DashboardBillingAmount {
  id: string
  workspaceId: string
  invoiceId: string
}

export interface DashboardBillingCardChange {
  id: string
  workspaceId: string
}

export interface DashboardBillingOrder {
  userId: string
  memberId: string
  name: string
}

export interface DashboardBillingChange {
  workspaceId: string
  subscriptionId?: string
  customerId?: string
  toldAt?: number
  planId: DashboardPlanId
  interval: DashboardBillingInterval
  active: boolean
  ended?: boolean
  endedAt?: number
  overdue?: boolean
  owes?: boolean
  arriving?: boolean
  settling?: boolean
  cancelsAt?: number | null
  next?: DashboardPlanNext | null
  renewsAt: number | null
  turnsAt?: number
  billsAt?: number | null
  invoices?: DashboardBillingInvoices
  order?: DashboardBillingOrder
}

export interface DashboardBillingReading {
  verified: boolean
  change: DashboardBillingChange | null
  refund?: DashboardBillingRefund
  card?: DashboardBillingCardChange
  tend?: () => Promise<void>
}

export interface DashboardCustomerRequest {
  workspaceId: string
  email: string
  name: string
  known?: string
}

export interface DashboardCheckoutLook {
  ground: string
  button: string
  logo: string | null
}

export interface DashboardCheckoutRequest {
  workspaceId: string
  customerId: string
  planId: DashboardPlanId
  interval: DashboardBillingInterval
  returnUrl: string
  backUrl: string
  look: DashboardCheckoutLook
  order?: DashboardBillingOrder
}

export interface DashboardPlanMoveRequest {
  customerId: string
  subscriptionId: string
  planId: DashboardPlanId
  interval: DashboardBillingInterval
}

export interface DashboardPlanMove {
  starts: DashboardPlanStart
  startsAt: number
  dueCents: number
  creditCents: number
  currency: string
}

export interface DashboardPlanMoving {
  billing: DashboardBillingPort
  request: DashboardPlanMoveRequest
}

export interface DashboardUsageTold {
  id: string
  customerId: string
  at: number
  count: number
}

export interface DashboardAiRoom {
  most: number
  roomier: boolean
}

export interface DashboardCustomerLeaving {
  customerId: string
  reports: DashboardUsageTold[]
  lately: boolean
  again?: boolean
}

export interface DashboardBillingPort {
  managed: boolean
  sold: (planId: DashboardPlanId) => boolean
  customer: (request: DashboardCustomerRequest) => Promise<string>
  mailTo: (customerId: string, email: string) => Promise<void>
  checkout: (request: DashboardCheckoutRequest) => Promise<string | null>
  portal: (customerId: string, returnUrl: string) => Promise<string>
  invoices: (customerId: string) => Promise<DashboardInvoice[]>
  invoice: (invoiceId: string) => Promise<DashboardBillingInvoice | null>
  upcoming: (subscriptionId: string) => Promise<DashboardBillingAhead | null>
  card: (subscriptionId: string) => Promise<DashboardBillingCard | null>
  preview: (request: DashboardPlanMoveRequest) => Promise<DashboardPlanMove>
  move: (
    request: DashboardPlanMoveRequest,
    shownCents: number | null,
    alone: DashboardBillingAlone,
  ) => Promise<DashboardPlanMove>
  report: (usage: DashboardUsageTold) => Promise<void>
  forget: (leaving: DashboardCustomerLeaving) => Promise<boolean>
  read: (
    raw: string,
    headers: Headers,
    turn: DashboardBillingTurn,
  ) => Promise<DashboardBillingReading>
}

export interface DashboardPlanNews {
  at: number
  before: DashboardPlanRow
  plan: DashboardPlanRow
  event: DashboardBillingEvent | null
  about: string
  falls: string
  opened: boolean
  removed: DashboardMemberRow[]
  change: DashboardBillingChange
}

export interface DashboardWorkspaceRow extends DashboardRow {
  name: string
  slug: string
  image: string | null
  named: boolean
  plan: DashboardPlanRow
  usage: Record<string, number>
  counts?: DashboardMonthCounts
  unsubscribePage: DashboardUnsubscribePageRow
  billingEmail: string
  replyTo: string
  hostImages: boolean
  imageSweep?: string
  requireTwoFactor: boolean
  customerId?: string
  planNews?: DashboardPlanNews | null
  extraLimit?: number | null
}

export interface DashboardUsageReportRow extends DashboardRow {
  customerId: string
  count: number
  until: number | null
  dueAt: number | null
  tries: number
  lost?: boolean
}

export interface DashboardMemberNotices {
  usage: boolean
  billing: boolean
}

export interface DashboardMemberRow extends DashboardRow {
  userId: string | null
  name: string
  email: string
  role: DashboardMemberRole
  status: DashboardMemberStatus
  invitedBy: string
  invitedAt: number | null
  lastActiveAt: number | null
  twoFactor: boolean
  notices?: DashboardMemberNotices
  byProgram?: boolean
}

export interface DashboardLimitIds {
  TRANSACTIONAL: 'transactional'
  MARKETING: 'marketing'
  RECEIVED: 'received'
  CONTACTS: 'contacts'
  DOMAINS: 'domains'
  MEMBERS: 'members'
  REQUESTS: 'requests'
  STORAGE: 'storage'
}

export interface DashboardStoreKinds {
  MEMORY: 'memory'
  D1: 'd1'
}

export interface DashboardWords {
  all: string[]
  none: string[]
}

export interface DashboardLinkedRows {
  collection: DashboardCollection
  field: string
  match: DashboardRowMatch
}

export interface DashboardRowMatch {
  workspaceId: string
  filters?: Record<string, string>
  among?: Record<string, readonly string[]>
  holding?: Record<string, readonly string[]>
  containing?: Record<string, readonly string[]>
  words?: DashboardWords
  linked?: DashboardLinkedRows
  either?: readonly DashboardRowMatch[]
  search?: string
  since?: number
  until?: number
  atMost?: Record<string, number>
}

export interface DashboardRowsWanted extends DashboardRowMatch {
  without?: readonly string[]
}

export interface DashboardRowCount {
  value: string
  total: number
}

export interface DashboardRowNewest {
  value: string
  id: string
}

export interface DashboardQuery extends DashboardRowsWanted {
  limit: number
  offset: number
  oldestFirst?: boolean
  after?: string
  before?: string
}

export interface DashboardWindowInput {
  range?: TimeRange
  from?: string
  to?: string
}

export interface DashboardListInput extends DashboardWindowInput {
  q?: string
  limit: number
  offset: number
  oldestFirst?: boolean
  after?: string
  before?: string
}

export interface DashboardListView<View> {
  object: DashboardObjects['LIST']
  data: View[]
  total: number
  hasMore: boolean
}

export interface DashboardPage<Row> {
  rows: Row[]
  total: number
}

export interface DashboardRowTexts {
  search: string
  data: string
}

export interface DashboardGrowth {
  add: (workspaceId: string | null, bytes: number) => void
  release: (workspaceId: string, bytes: number) => void
  of: (workspaceId: string) => number
  take: (workspaceId: string) => number
  over: (bytes: number) => string[]
  sized: (bytes: number | undefined) => void
  size: () => number
  crowded: () => boolean
}

export interface DashboardStore {
  kind: DashboardStoreKind
  growth: DashboardGrowth
  list<Name extends DashboardCollection>(
    collection: Name,
    query: DashboardQuery,
  ): Promise<DashboardPage<DashboardRows[Name]>>
  rows<Name extends DashboardCollection>(
    collection: Name,
    query: DashboardQuery,
  ): Promise<DashboardRows[Name][]>
  counts(
    collection: DashboardCollection,
    field: string,
    match: DashboardRowMatch,
  ): Promise<DashboardRowCount[]>
  newest(
    collection: DashboardCollection,
    field: string,
    match: DashboardRowMatch,
  ): Promise<DashboardRowNewest[]>
  get<Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
  ): Promise<DashboardRows[Name] | null>
  recent<Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
  ): Promise<DashboardRows[Name] | null>
  getMany<Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    ids: string[],
    without?: readonly string[],
  ): Promise<DashboardRows[Name][]>
  find<Name extends DashboardCollection>(
    collection: Name,
    field: string,
    value: string,
  ): Promise<DashboardRows[Name] | null>
  findMany<Name extends DashboardCollection>(
    collection: Name,
    field: string,
    value: string,
  ): Promise<DashboardRows[Name][]>
  put<Name extends DashboardCollection>(
    collection: Name,
    row: DashboardRows[Name],
  ): Promise<DashboardRows[Name]>
  putMany<Name extends DashboardCollection>(
    collection: Name,
    rows: DashboardRows[Name][],
  ): Promise<void>
  replace<Name extends DashboardCollection>(
    collection: Name,
    row: DashboardRows[Name],
    when?: Record<string, DashboardFieldValue>,
  ): Promise<DashboardRows[Name] | null>
  replaceMany<Name extends DashboardCollection>(
    collection: Name,
    rows: DashboardRows[Name][],
  ): Promise<void>
  insert<Name extends DashboardCollection>(
    collection: Name,
    row: DashboardRows[Name],
  ): Promise<boolean>
  insertMany<Name extends DashboardCollection>(
    collection: Name,
    rows: DashboardRows[Name][],
  ): Promise<string[]>
  held(
    collection: DashboardCollection,
    workspaceId: string,
    field: string,
    values: string[],
  ): Promise<string[]>
  claimDue<Name extends DashboardCollection>(
    collection: Name,
    before: number,
    until: number,
    limit: number,
    step?: string,
  ): Promise<DashboardRows[Name][]>
  adjust<Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
    change: DashboardAdjustment,
    create?: DashboardRows[Name],
  ): Promise<boolean>
  adjustMany(
    collection: DashboardCollection,
    workspaceId: string,
    changes: Record<string, DashboardAmendment>,
  ): Promise<string[]>
  amend<Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
    change: DashboardAmendment,
  ): Promise<DashboardRows[Name] | null>
  walk<Name extends DashboardCollection>(
    collection: Name,
    walk: DashboardWalk,
  ): Promise<DashboardRows[Name][]>
  remove(collection: DashboardCollection, workspaceId: string, id: string): Promise<boolean>
  removeMany(collection: DashboardCollection, workspaceId: string, ids: string[]): Promise<string[]>
  removeBefore(collection: DashboardCollection, before: number, limit: number): Promise<number>
  removeWorkspace(workspaceId: string): Promise<number>
  removeMatching(collection: DashboardCollection, field: string, value: string): Promise<number>
  removeWhere(collection: DashboardCollection, match: DashboardRowMatch): Promise<number>
  adjustWhere(
    collection: DashboardCollection,
    match: DashboardRowMatch,
    change: DashboardAdjustment,
  ): Promise<number>
}

export interface DashboardTransportResult {
  accepted: boolean
  detail: string
  providerId?: string | null
  status?: DashboardEmailStatus
  unreachable?: boolean
  deferred?: boolean
  doubtful?: boolean
  listed?: boolean
  waitsFor?: string
  stands?: boolean
}

export interface DashboardServiceRoom {
  left: number
  waitsFor: string
}

export interface DashboardSendOptions {
  tracking?: DashboardSendTracking
  joins?: boolean
  emailId?: string | null
  keepsListed?: boolean
}

export interface DashboardSendTracking {
  opens: boolean
  clicks: boolean
}

export interface DashboardDomainLinked {
  platformDomainId: string | null
  platformRouteId: string | null
  status: DashboardDomainStatus
  records: DashboardDomainRecordRow[]
  detail: string
  noted?: boolean
}

export interface DashboardDomainAdded {
  saved: DashboardDomainRow
  others: number
}

export interface DashboardDomainPort {
  add: (domain: DashboardDomainRow, askedBy?: string | null) => Promise<DashboardDomainLinked>
  check: (domain: DashboardDomainRow, askedBy?: string | null) => Promise<DashboardDomainLinked>
  look?: (domain: DashboardDomainRow) => Promise<DashboardDomainLinked>
  remove: (domain: DashboardDomainRow) => Promise<void>
  setupUrl?: (domain: DashboardDomainRow) => Promise<string | null>
}

export interface DashboardAddressPort {
  keep: (address: string) => Promise<void>
  drop: (address: string) => Promise<void>
}

export interface DashboardAccountDomainPort extends DashboardDomainPort {
  account: string
  knows: (domain: DashboardDomainRow) => Promise<boolean>
  held?: (domain: DashboardDomainRow) => Promise<boolean>
  resumes?: boolean
}

export interface DashboardRequestLimitInput {
  key: string
}

export interface DashboardRequestLimitOutcome {
  success: boolean
}

export interface DashboardRequestLimiter {
  limit: (input: DashboardRequestLimitInput) => Promise<DashboardRequestLimitOutcome>
}

export interface DashboardKeyRequestsPort {
  allows: (workspaceId: string) => Promise<boolean>
}

export interface DashboardPorts {
  firstPlan: DashboardPlan
  selfHosted: boolean
  passwords: boolean
  signUps: DashboardSignUp
  now: () => number
  id: (prefix: DashboardIdPrefix) => string
  idFor: (prefix: DashboardIdPrefix, key: string) => Promise<string>
  secret: (prefix: string) => string
  hash: (value: string) => Promise<string>
  lookup: (name: string, type: DashboardDnsType) => Promise<string[]>
  link: ((workspaceId: string) => Promise<DashboardPlatformLinkRow | null>) | null
  deliver:
    | ((
        letter: DashboardOutgoing,
        tracking: DashboardSendTracking,
        link?: DashboardSendAhead['link'],
      ) => Promise<DashboardTransportResult>)
    | null
  scheduling: DashboardSchedulingPort | null
  suppressions: DashboardSuppressionPort | null
  statistics: DashboardStatisticsPort | null
  mail: ((mail: DashboardSystemMail) => Promise<DashboardTransportResult>) | null
  support: string | null
  forwardingDomain: string | null
  deliverMany:
    | ((
        batch: DashboardOutgoing[],
        tracking: DashboardSendTracking,
        link?: DashboardSendAhead['link'],
      ) => Promise<DashboardTransportResult[]>)
    | null
  domains: DashboardDomainPort | null
  dns: DashboardDnsPort | null
  domainRegions: boolean
  addresses: DashboardAddressPort | null
  bulkRefusal: string | null
  messageIdOf: ((providerId: string) => string) | null
  headersTaken:
    | ((headers: Record<string, string>, from: string) => Record<string, string>)
    | null
  untracked: string | null
  tracksHere: boolean
  writesText: boolean
  sendsOnly: string | null
  release: ((workspaceId: string) => Promise<void>) | null
  room: ((workspaceId: string, domain: string) => Promise<DashboardServiceRoom>) | null
  heldSchedule: boolean
  apiUrl: string | null
  appUrl: string | null
  siteUrl: string | null
  billing: DashboardBillingPort | null
  model: ((choice?: DashboardAiModel) => Promise<DashboardAskModel>) | null
  docs: DashboardAskDocsRead | null
  sign: (value: string) => Promise<string>
  post: (url: string, body: string, headers: Record<string, string>) => Promise<DashboardPostResult>
  queuesWebhooks: boolean
  webhooksAfter?: DashboardDefer
  read: (url: string, headers: Record<string, string>) => Promise<DashboardReadResult>
  download: (url: string) => Promise<DashboardDownload>
  downloadFile: DashboardFileFetch
  files: DashboardFilesPort | null
  sleep: (ms: number) => Promise<void>
  vault: DashboardVaultPort | null
  botCheck: DashboardBotCheckPort | null
  locator: DashboardLocatorPort | null
  keyRequests: DashboardKeyRequestsPort | null
  cloudSmtp: DashboardSmtpHost | null
  platformKeyRefused: ((key: string, baseUrl: string | null) => Promise<boolean>) | null
  openEmailKeyProblem: ((key: string, baseUrl: string | null) => Promise<string | null>) | null
  cloudflareTokenProblem:
    | ((
        token: string,
        baseUrl: string | null,
        accounts: readonly string[],
      ) => Promise<string | null>)
    | null
  amazonSesKeyChecked:
    | ((key: AwsKey, baseUrl: string | null) => Promise<AmazonSesKeyChecked>)
    | null
}

export interface DashboardBotCheckPort {
  siteKey: string
  passes: (token: string, address: string | null) => Promise<DashboardBotCheckOutcome>
}

export interface DashboardSystemMail {
  to: string
  subject: string
  text: string
  html?: string
  replyTo?: string
  letter?: string
  aboutWorkspaceId?: string
  kept?: DashboardSystemMailCopy
  tags?: Record<string, string>
  tracking?: DashboardSendTracking
}

export interface DashboardSessionUser {
  id: string
  name: string
  email: string
  image: string | null
  twoFactor?: boolean
  signedInAt?: number
}

export interface DashboardWorkspaceOrderRow extends DashboardRow {
  userId: string
  userName: string
  email: string
  twoFactor: boolean
  memberId: string
  name: string
  image: string | null
  planId: DashboardPlanId
  interval: DashboardBillingInterval
  customerId?: string
}

export interface DashboardOpenedWorkspace {
  id: string
  name: string
  slug: string
  image: string | null
  named: boolean
  plan?: DashboardPlan
  usage?: Record<string, number>
}

export interface DashboardWorkspaceFace {
  name: string
  image: string | null
  plan: string
}

export interface DashboardPersonChanges {
  name?: string
  image?: string | null
}

export interface DashboardCodeAsked {
  success: boolean
  password?: boolean
}

export interface DashboardAuthOptions {
  email: boolean
  password: boolean
  google: boolean
  github: boolean
  devCodes: boolean
  botCheck: string | null
  terms: boolean
  invitedOnly: boolean
}

export interface DashboardJoinAnswer {
  member: DashboardMemberRow | null
  refusal: DashboardRefusal | null
}

export interface DashboardInstanceUserInput {
  email: string
  password: string
  name?: string
  joining?: DashboardMemberRow
}

export interface DashboardInstanceOutcome {
  done: boolean
  problems: string[]
}

export interface DashboardInstanceProblems {
  signInOff: string
  noPassword: string
  email: (value: string) => string
  taken: (email: string) => string
  unknown: (email: string) => string
  tooLong: (max: number) => string
  rule: (label: string) => string
}

export interface DashboardPeople {
  updateUser(id: string, changes: DashboardPersonChanges): Promise<DashboardSessionUser | null>
  twoFactorCheck(
    person: DashboardTwoFactorPerson,
    code: string,
    request: Request | undefined,
  ): Promise<DashboardTwoFactorCheck>
  emailTaken(email: string): Promise<boolean>
  changeEmail(
    id: string,
    email: string,
    request: Request | undefined,
  ): Promise<DashboardSessionUser | null>
  removePerson(id: string): Promise<boolean>
}

export interface DashboardAuth extends DashboardPeople {
  options(request: Request): Promise<DashboardAuthOptions>
  handle(request: Request): Promise<Response>
  userOf(request: Request): Promise<DashboardSessionUser | null>
  devCodeFor(request: Request, email: string): string | null
  userCount(): Promise<number>
  createUser(input: DashboardInstanceUserInput): Promise<DashboardSessionUser | null>
  setPassword(email: string, password: string): Promise<boolean>
  passwordMark(id: string): Promise<string>
  userByEmail(email: string): Promise<DashboardSessionUser | null>
  userById(id: string): Promise<DashboardSessionUser | null>
  resetTwoFactor(email: string): Promise<boolean>
}

export interface DashboardWorker {
  fetch: (request: Request, env: DashboardEnv, context: ExecutionContext) => Promise<Response>
  scheduled: (controller: unknown, env: DashboardEnv, context: ExecutionContext) => Promise<void>
}

export interface DashboardActor {
  kind: DashboardActorKind
  workspaceId: string
  userId: string | null
  keyId: string | null
  name: string
  email: string
  image: string | null
  role: DashboardMemberRole | null
  scopes: readonly DashboardScope[]
  domainId: string | null
  mode: DashboardMode
  twoFactor?: boolean
  signedInAt?: number | null
  locked?: DashboardRefusalDetail | null
  expiresAt?: number | null
  personId?: string | null
  textLeft?: number | null
  byProgram?: boolean
}

export interface DashboardContext {
  actor: DashboardActor
  live?: DashboardLiveActor
  store: DashboardStore
  ports: DashboardPorts
  people?: DashboardPeople | null
  defer?: DashboardDefer
  request?: Request
  via?: DashboardActivityWay
  asTool?: boolean
  replayed?: () => void
}

export interface DashboardMethodHttp {
  method: DashboardHttpMethod
  path: string
}

export interface DashboardMethodSpec<Input extends ZodTypeAny, Output extends ZodTypeAny> {
  namespace: DashboardNamespace
  call: DashboardCall
  title: string
  description: string
  ask: string
  effect: DashboardEffect
  scope: DashboardScope
  alsoNeeds?: DashboardScope
  person?: boolean
  hints?: Partial<DashboardToolHints>
  asTool?: Partial<DashboardToolWording>
  asToolCheck?: (context: DashboardContext, input: z.output<Input>) => Promise<void>
  asToolPreview?: (
    context: DashboardContext,
    input: z.output<Input>,
  ) => Promise<DashboardToolPreview>
  http: DashboardMethodHttp
  input: Input
  output: Output
  sample: z.input<Input>
  run: (context: DashboardContext, input: z.output<Input>) => Promise<z.input<Output>>
}

export interface DashboardMethod<
  Input extends ZodTypeAny = ZodTypeAny,
  Output extends ZodTypeAny = ZodTypeAny,
> extends DashboardMethodSpec<Input, Output> {
  name: string
  kind: DashboardMethodKind
}

export interface DashboardRemoved {
  object: DashboardObjectName
  id: string
  deleted: true
}

export interface DashboardErrorOptions {
  kind: DashboardErrorCode
  code: string
  message: string
  messageKey: string
  params?: Record<string, string | number>
}

export interface DashboardRefusalDetail {
  kind: DashboardErrorCode
  message: string
  messageKey: string
}

export interface DashboardErrorBody {
  error: {
    type: string
    code: string
    message: string
    requestId: string
  }
}

export interface DashboardSqlMeta {
  changes?: number
  size_after?: number
}

export interface DashboardSqlResult<Row> {
  results: Row[]
  meta?: DashboardSqlMeta
}

export interface DashboardSqlStatement {
  bind(...values: unknown[]): DashboardSqlStatement
  all<Row>(): Promise<DashboardSqlResult<Row>>
  first<Row>(): Promise<Row | null>
  run(): Promise<DashboardSqlResult<unknown>>
}

export interface DashboardSqlDatabase {
  prepare(sql: string): DashboardSqlStatement
  batch(statements: DashboardSqlStatement[]): Promise<DashboardSqlResult<unknown>[]>
}

export interface DashboardTurns {
  lanes: number
  until: number
  now: () => number
}

export interface DashboardSqlStatements {
  SIZE: string
  UPSERT: string
  INSERT_NEW: string
  CLAIM_DUE: string
  CLAIM_STEP: string
  CLAIM_RETRY: string
  CREATE_OR: string
  CHANGE: string
  SEARCH_AGAIN: string
  REPLACE: string
  REPLACE_MOVED: string
  ONE: string
  REMOVE: string
  REMOVE_MANY: string
  REMOVE_WORKSPACE: string
  REMOVE_WHERE: string
  REMOVE_MATCHING: string
  REMOVE_OLD: string
  ROWS: string
  ROWS_WITHOUT: string
  ROWS_WITHOUT_FROM: string
  WHERE: string
  COUNT: string
  EACH: string
  EACH_COUNT: string
  EACH_COUNTED: string
  EACH_NEWEST: string
  EACH_LATEST: string
  FIND: string
  FIND_MANY: string
  KEY: string
  NEWEST: string
  OLDEST: string
  SCOPE: string
  SINCE: string
  UNTIL: string
  SEARCH: string
  EVERY_WORD: string
  NO_WORD: string
  LISTED: string
  LINKED: string
  LINKED_TO: string
  AND: string
  OR: string
  NEVER: string
  FIRST: string
  BELOW: string
  ABOVE: string
  INSERT_ROWS: string
  INSERT_ROW: string
  INSERT_ROWS_NEW: string
  HELD: string
  HELD_FROM: string
  MANY: string
  RETURNING: string
  RETURNING_TOTAL: string
  RETURNING_ID: string
  PAST_ID: string
  BEFORE_ID: string
  BY_ID: string
}

export interface DashboardSqlClause {
  sql: string
  values: unknown[]
}

export interface DashboardRemovedRecord {
  id: string
}

export interface DashboardSqlInserted {
  id: string
  total: number
}

export interface DashboardSqlAsked<Row> {
  match: DashboardSqlClause
  statement: DashboardSqlStatement
  rowsIn: (found: DashboardSqlResult<unknown> | undefined) => Row[]
}

export interface DashboardSqlChange {
  workspaceId: string
  id: string
  payer: string | null
  heavy: boolean
  statement: DashboardSqlStatement
}

export interface DashboardSqlValue {
  value: string | null
}

export interface DashboardSqlCursor extends DashboardSqlClause {
  oldest: boolean
  backwards: boolean
}

export interface DashboardSqlRecord {
  data: string
}

export interface DashboardSqlCount {
  total: number
}

export interface DashboardAdjustment {
  at: number
  add?: Record<string, number>
  set?: Record<string, unknown>
}

export interface DashboardAmendment extends DashboardAdjustment {
  when?: Record<string, DashboardFieldValue>
  within?: Record<string, number>
  floor?: Record<string, number>
}

export interface DashboardRowChange<Row> {
  known?: Row
  read: () => Promise<Row | null>
  change: (row: Row) => Row | Promise<Row>
  held?: (row: Row) => Record<string, DashboardFieldValue>
}

export interface DashboardRowRevision<Row> {
  before: Row
  after: Row
}

export interface DashboardEmailTaking {
  workspace: DashboardWorkspaceRow
  stored: DashboardWorkspaceRow
  place: DashboardCountPlace
  count: number
  after: number
  extra: DashboardExtras
}

export interface DashboardEmailsBack {
  workspace: DashboardWorkspaceRow
  extra: DashboardExtras
}

export interface DashboardWalk {
  workspaceId: string
  prefix: string
  after: string | null
  filters?: Record<string, string>
  limit: number
}

export interface DashboardThrottleRow extends DashboardRow {
  count: number
  usage?: Record<string, number>
}

export interface DashboardServerRow extends DashboardRow {
  ownerUserId: string | null
  signUps: DashboardSignUp
  limits: Record<string, number>
  sending: DashboardServerSending | null
  platformKey: string | null
  openEmailKey?: string | null
  cloudflareToken?: string | null
  amazonSesKey?: string | null
  amazonSesRegion?: string | null
}

export interface DashboardInvitationFound {
  member: DashboardMemberRow
  workspace: string
  expiresAt: number
}

export interface DashboardInvitationDetails {
  email: string
  workspace: string
  role: DashboardMemberRole
  invitedBy: string
  expiresAt: string
  known: boolean
}

export interface DashboardInvitationAnswer {
  status: number
  body: Record<string, unknown>
}

export interface DashboardInvitationInput {
  token: string
  password: string
  name?: string
}

export interface DashboardInstanceOwnerInput {
  email: string
  password?: string
}

export interface DashboardInstanceOwnerOutcome extends DashboardInstanceOutcome {
  made: boolean
  before: string | null
}

export interface DashboardInstanceServer {
  saved: boolean
  signUps: DashboardSignUp
  limits: Record<string, number>
}

export interface DashboardEnv {
  DB?: DashboardSqlDatabase
  FILES?: DashboardBucket
  KEY_REQUESTS?: DashboardRequestLimiter
  COOKIE_DOMAIN?: string
  DASHBOARD_DEMO?: string
  API_URL?: string
  APP_URL?: string
  SITE_URL?: string
  AUTH_SECRET?: string
  AUTH_DEV_CODES?: string
  REVIEW_EMAIL?: string
  REVIEW_PASSWORD?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
  OPEN_ROUTER_API_KEY?: string
  OPEN_ROUTER_API_URL?: string
  AI_CHAT_MODEL?: string
  STRIPE_SECRET_KEY?: string
  STRIPE_WEBHOOK_SECRET?: string
  STRIPE_TAX?: string
  NEXTMAIL_WEBHOOK_SECRET?: string
  NEXTMAIL_API_KEY?: string
  NEXTMAIL_API_URL?: string
  PLATFORM_TENANCY?: string
  OPENEMAIL_API_KEY?: string
  OPENEMAIL_API_URL?: string
  CLOUDFLARE_EMAIL_TOKEN?: string
  CLOUDFLARE_EMAIL_API_URL?: string
  AWS_SES_REGION?: string
  AWS_SES_ACCESS_KEY_ID?: string
  AWS_SES_SECRET_ACCESS_KEY?: string
  AWS_SES_API_URL?: string
  MAIL_FROM?: string
  SUPPORT_EMAIL?: string
  FORWARDING_DOMAIN?: string
  SMTP_HOST?: string
  TURNSTILE_SITE_KEY?: string
  TURNSTILE_SECRET_KEY?: string
  IP2GEO_API_URL?: string
  IP2GEO_SECRET_KEY?: string
  SELF_HOSTED?: string
  AUTH_PASSWORDS?: string
  AUTH_SIGN_UPS?: string
  PLAN_LIMITS?: string
}

export interface DashboardSeedWorkspace {
  id: string
  name: string
  slug: string
  image: string | null
  named: boolean
  age: number
  plan: Omit<DashboardPlanRow, 'renewsAt'>
  usage: Record<string, number>
  unsubscribePage: DashboardUnsubscribePageRow
  billingEmail: string
  replyTo: string
  hostImages: boolean
  requireTwoFactor: boolean
}

export interface DashboardSeedMetricDomain {
  domain: string
  daily: number
  delivered: number
  opened: number
  clicked: number
  bounced: number
  complained: number
}

export interface DashboardSeed {
  workspace: DashboardWorkspaceRow
  rows: { [Name in DashboardCollection]?: DashboardRows[Name][] }
}

export interface DashboardGroupSlots {
  store: (env: DashboardEnv) => DashboardStore
  ports: (env: DashboardEnv, store: DashboardStore) => DashboardPorts
  auth: (env: DashboardEnv, store: DashboardStore, ports: DashboardPorts) => DashboardAuth | null
  platform: (env: DashboardEnv, store: DashboardStore) => DashboardPlatform | null
  openEmail?: (env: DashboardEnv, store: DashboardStore) => DashboardOpenEmail | null
  cloudflare?: (env: DashboardEnv, store: DashboardStore) => DashboardCloudflareEmail | null
}
