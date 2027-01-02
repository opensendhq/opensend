import type {
  AdminChangeValue,
  AdminEmailOrigin,
  AdminErrorCode,
  AdminSignInMethod,
  AdminSystemMailStatus,
  AdminUsageState,
} from '#api/types/types/admin-contract'
import type { DashboardNoticeOutcome } from '#api/types/types/dashboard-notices'
import type {
  DashboardVisitEdge,
  DashboardVisitSignals,
} from '#api/types/interfaces/dashboard-visits'

export interface AdminAccess {
  MARK_HEADER: string
  PASSED_VALUE: string
  REFUSED_VALUE: string
  REQUESTED_WITH_HEADER: string
  REQUESTED_WITH_VALUE: string
  RETURN_PARAM: string
  SIGN_IN_STATUS: number
}

export interface AdminErrorCodes {
  ADMIN_ACCESS_REQUIRED: 'ADMIN_ACCESS_REQUIRED'
  ADMIN_ACCESS_UNAVAILABLE: 'ADMIN_ACCESS_UNAVAILABLE'
  ADMIN_UNAVAILABLE: 'admin_unavailable'
  ADMIN_ORIGIN_REFUSED: 'admin_origin_refused'
  ADMIN_NOT_FOUND: 'admin_not_found'
  ADMIN_SIGNED_OUT: 'admin_signed_out'
  ADMIN_SIGN_IN_OFF: 'admin_sign_in_off'
  ADMIN_BAD_REQUEST: 'admin_bad_request'
  ADMIN_TOO_MANY_ATTEMPTS: 'admin_too_many_attempts'
  ADMIN_CODE_REFUSED: 'admin_code_refused'
  ADMIN_MAIL_OFF: 'admin_mail_off'
  ADMIN_FAILED: 'admin_failed'
  ADMIN_MISSING: 'admin_missing'
  ADMIN_CONFLICT: 'admin_conflict'
  ADMIN_TAKEN: 'admin_taken'
  ADMIN_OWNER_TWO_FACTOR: 'admin_owner_two_factor'
  ADMIN_BILLING_UNREACHABLE: 'admin_billing_unreachable'
}

export interface AdminErrorDetails {
  type: string
  code: AdminErrorCode
  message: string
  messageKey: string
  requestId: string
  field?: string
}

export interface AdminErrorBody {
  error: AdminErrorDetails
}

export interface AdminSessionBody {
  email: string
  name: string
}

export interface AdminSignInOptions {
  signIn: boolean
  devCodes: boolean
}

export interface AdminDoneBody {
  success: boolean
}

export interface AdminDevCodeBody {
  code: string | null
}

export interface AdminHealthBody {
  status: string
}

export interface AdminQueryNames {
  SEARCH: string
  LIMIT: string
  OFFSET: string
  RANGE: string
  FROM: string
  TO: string
  METHOD: string
  VERIFIED: string
  TWO_FACTOR: string
  PLAN: string
  COUNTRY: string
  BROWSER: string
  SYSTEM: string
  DEVICE: string
  KIND: string
  SIGNED: string
  SURFACE: string
  NETWORK: string
  STATUS: string
  MODE: string
  REGION: string
  RECEIVING: string
  WORKSPACE: string
  SPAM: string
  FILES: string
  MAILBOX: string
  ORIGIN: string
  LETTER: string
  HAPPENED: string
  RECIPIENT: string
}

export interface AdminVisitKinds {
  PEOPLE: 'people'
  BOTS: 'bots'
  ALL: 'all'
}

export interface AdminSystemMailStatuses {
  COMPLAINED: 'complained'
  BOUNCED: 'bounced'
  FAILED: 'failed'
  SUPPRESSED: 'suppressed'
  REFUSED: 'refused'
  CLICKED: 'clicked'
  OPENED: 'opened'
  DELIVERED: 'delivered'
  DELAYED: 'delayed'
  SENT: 'sent'
  SENDING: 'sending'
}

export interface AdminSystemMailHappenings {
  DELIVERED: 'delivered'
  OPENED: 'opened'
  CLICKED: 'clicked'
  DELAYED: 'delayed'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
  SUPPRESSED: 'suppressed'
  FAILED: 'failed'
  PROBLEM: 'problem'
}

export interface AdminEmailOrigins {
  API: 'api'
  BROADCAST: 'broadcast'
  AUTOMATION: 'automation'
}

export interface AdminChangeKinds {
  WORKSPACE: 'workspace'
  USER: 'user'
}

export interface AdminWorkspaceFields {
  NAME: 'name'
  BILLING_EMAIL: 'billingEmail'
  REPLY_TO: 'replyTo'
  REQUIRE_TWO_FACTOR: 'requireTwoFactor'
}

export interface AdminUserFields {
  NAME: 'name'
  EMAIL: 'email'
}

export interface AdminSystemMailWorkspace {
  id: string
  name: string | null
}

export interface AdminSystemMailRow {
  id: string
  createdAt: string
  letter: string
  workspace: AdminSystemMailWorkspace | null
  to: string
  subject: string
  status: AdminSystemMailStatus
  opens: number
  clicks: number
  lastEventAt: string | null
}

export interface AdminSystemMailCounts {
  sent: number
  delivered: number
  delayed: number
  bounced: number
  complained: number
  failed: number
  suppressed: number
  opens: number
  clicks: number
}

export interface AdminSystemMailLink {
  url: string
  label: string | null
  clicks: number
  lastAt: string
}

export interface AdminSystemMailEvent {
  id: string
  type: string
  at: string
  detail: string | null
  url: string | null
  label: string | null
  client: string | null
  device: string | null
  os: string | null
  via: string | null
  country: string | null
  region: string | null
  city: string | null
  ip: string | null
  network: string | null
  timezone: string | null
  userAgent: string | null
  first: boolean | null
}

export interface AdminSystemMailSubject {
  id: string
  to: string
  letter: string
  subject: string
}

export interface AdminSystemMailFeedRow extends AdminSystemMailEvent {
  mail: AdminSystemMailSubject
}

export interface AdminSystemMailTotals {
  emails: number
  delivered: number
  opened: number
  clicked: number
  delayed: number
  bounced: number
  complained: number
  suppressed: number
  failed: number
  problem: number
}

export interface AdminSystemMailDay extends AdminSystemMailTotals {
  day: string
}

export interface AdminSystemMailLetter extends AdminSystemMailTotals {
  letter: string
  lastAt: string | null
}

export interface AdminSystemMailClick extends AdminSystemMailLink {
  letter: string
}

export interface AdminSystemMailsSummary {
  from: string
  to: string
  totals: AdminSystemMailTotals
  before: AdminSystemMailTotals
  days: AdminSystemMailDay[]
  letters: AdminSystemMailLetter[]
  clicks: AdminSystemMailClick[]
  readers: AdminCount[]
  waiting: number
  givenUp: number
}

export interface AdminSystemMailWaiting {
  id: string
  letter: string
  workspace: AdminSystemMailWorkspace
  to: string
  state: DashboardNoticeOutcome
  dueAt: string | null
  tries: number
  updatedAt: string
}

export interface AdminSystemMailLetterBody extends AdminSystemMailLetter {
  subject: string
  html: string
  text: string
}

export interface AdminSystemMailBody extends AdminSystemMailRow {
  updatedAt: string
  replyTo: string | null
  providerId: string | null
  failure: string | null
  html: string
  text: string
  counts: AdminSystemMailCounts
  links: AdminSystemMailLink[]
  events: AdminSystemMailEvent[]
}

export interface AdminEmailRow {
  id: string
  workspaceId: string
  workspaceName: string
  createdAt: string
  from: string
  to: string[]
  recipients: number
  subject: string
  status: string
  mode: string
  domain: string
  origin: AdminEmailOrigin
  scheduledAt: string | null
}

export interface AdminWorkspaceSettings {
  name: string
  billingEmail: string
  replyTo: string
  requireTwoFactor: boolean
}

export interface AdminWorkspaceEdit {
  before: AdminWorkspaceSettings
  after: AdminWorkspaceSettings
}

export interface AdminUserProfile {
  name: string
  email: string
}

export interface AdminUserEdit {
  before: AdminUserProfile
  after: AdminUserProfile
}

export interface AdminChangeField {
  field: string
  from: AdminChangeValue
  to: AdminChangeValue
}

export interface AdminChange {
  id: string
  at: string
  adminEmail: string
  adminName: string
  fields: AdminChangeField[]
}

export interface AdminChoices {
  YES: 'yes'
  NO: 'no'
}

export interface AdminSignInMethods {
  CODE: 'code'
  GOOGLE: 'google'
  GITHUB: 'github'
  PASSWORD: 'password'
}

export interface AdminListBody<Row> {
  data: Row[]
  total: number
  limit: number
  offset: number
}

export interface AdminUserRow {
  id: string
  name: string
  email: string
  verified: boolean
  twoFactor: boolean
  admin: boolean
  methods: AdminSignInMethod[]
  workspaces: number
  createdAt: string
  lastSeenAt: string | null
}

export interface AdminUserMembership {
  workspaceId: string
  workspaceName: string | null
  plan: string | null
  role: string
  status: string
  joinedAt: string
  lastActiveAt: string | null
}

export interface AdminUserSession {
  id: string
  createdAt: string
  lastUsedAt: string
  expiresAt: string
  live: boolean
  address: string | null
  browser: string
  system: string
  device: string
}

export interface AdminUserBody extends AdminUserRow {
  updatedAt: string
  visits: number
  memberships: AdminUserMembership[]
  sessions: AdminUserSession[]
  changes: AdminChange[]
}

export interface AdminPlanNext {
  name: string
  startsAt: string | null
}

export interface AdminWorkspacePlan {
  id: string
  name: string
  interval: string | null
  renewsAt: string | null
  paidUntil: string | null
  cancelsAt: string | null
  next: AdminPlanNext | null
  held: boolean
  owes: boolean
}

export interface AdminWorkspaceOwner {
  userId: string | null
  name: string
  email: string
}

export interface AdminWorkspaceRow {
  id: string
  name: string
  slug: string
  plan: AdminWorkspacePlan
  owner: AdminWorkspaceOwner | null
  members: number
  domains: number
  sent: number
  createdAt: string
}

export interface AdminWorkspaceUsage {
  id: string
  used: number
  limit: number | null
}

export interface AdminWorkspaceMember {
  id: string
  userId: string | null
  name: string
  email: string
  role: string
  status: string
  twoFactor: boolean
  joinedAt: string
  lastActiveAt: string | null
}

export interface AdminWorkspaceDomain {
  id: string
  name: string
  status: string
  region: string
  createdAt: string
}

export interface AdminDomainRow {
  id: string
  name: string
  status: string
  region: string
  workspaceId: string
  workspaceName: string | null
  records: number
  recordsVerified: number
  receiving: boolean
  createdAt: string
}

export interface AdminDomainRecord {
  id: string
  type: string
  host: string
  value: string
  priority: number | null
  ttl: string
  status: string
}

export interface AdminDomainEvent {
  id: string
  title: string
  at: string
  status: string
  detail: string
}

export interface AdminDomainReceived {
  messages: number
  mailboxes: number
  spam: number
  lastAt: string | null
}

export interface AdminDomainBody extends AdminDomainRow {
  updatedAt: string
  openTracking: boolean
  clickTracking: boolean
  platformDomainId: string | null
  platformRouteId: string | null
  plan: string | null
  owner: AdminWorkspaceOwner | null
  recordList: AdminDomainRecord[]
  events: AdminDomainEvent[]
  received: AdminDomainReceived
  keys: number
  sentEver: number
  sending: AdminSendingBody
}

export interface AdminMailboxRow {
  address: string
  received: number
  spam: number
  firstAt: string
  lastAt: string
}

export interface AdminMailboxBody {
  address: string
  domainId: string
  domainName: string
  workspaceId: string
  workspaceName: string | null
  received: number
  spam: number
  firstAt: string | null
  lastAt: string | null
}

export interface AdminReceivedRow {
  id: string
  receivedAt: string
  from: string
  fromName: string | null
  to: string
  subject: string
  spam: boolean
  size: number
  files: number
  truncated: boolean
}

export interface AdminCount {
  id: string
  count: number
}

export interface AdminSendingCounts {
  sent: number
  delivered: number
  opened: number
  clicked: number
  bounced: number
  complained: number
}

export interface AdminSendingDay extends AdminSendingCounts {
  day: string
}

export interface AdminSendingBody {
  days: AdminSendingDay[]
  totals: AdminSendingCounts
}

export interface AdminWorkspaceBody extends AdminWorkspaceRow {
  updatedAt: string
  billingEmail: string
  replyTo: string
  requireTwoFactor: boolean
  usage: AdminWorkspaceUsage[]
  memberList: AdminWorkspaceMember[]
  domainList: AdminWorkspaceDomain[]
  counts: AdminCount[]
  sentEver: number
  sending: AdminSendingBody
  ownerTwoFactor: boolean
  changes: AdminChange[]
}

export interface AdminVisitRow {
  id: string
  at: string
  surface: string
  path: string
  userId: string | null
  name: string | null
  email: string | null
  known: boolean
  ip: string | null
  countryCode: string | null
  city: string | null
  browser: string
  system: string
  device: string
  referrerHost: string | null
  bot: string | null
  botReason: string | null
}

export interface AdminVisitAccount {
  userId: string
  name: string | null
  email: string | null
  visits: number
  lastAt: string
}

export interface AdminVisitNetwork {
  visits: number
  firstAt: string | null
  lastAt: string | null
  accounts: AdminVisitAccount[]
}

export interface AdminBillingOrder {
  id: string
  at: string
  number: string | null
  product: string | null
  reason: string | null
  status: string
  paid: boolean
  currency: string
  totalCents: number
  refundedCents: number
}

export interface AdminBillingSubscription {
  id: string
  product: string | null
  status: string
  amountCents: number
  currency: string
  interval: string | null
  startedAt: string | null
  periodStart: string | null
  periodEnd: string | null
  canceledAt: string | null
  endsAt: string | null
  endedAt: string | null
  cancelReason: string | null
}

export interface AdminBillingCustomer {
  id: string
  email: string | null
  name: string | null
  country: string | null
  createdAt: string | null
}

export interface AdminBillingTotal {
  currency: string
  paidCents: number
  refundedCents: number
  orders: number
}

export interface AdminUsageStates {
  REPORTED: 'reported'
  WAITING: 'waiting'
  LOST: 'lost'
}

export interface AdminBillingUsage {
  id: string
  at: string
  emails: number
  state: AdminUsageState
}

export interface AdminExtraEmails {
  emails: number
  cents: number
  limit: number | null
}

export interface AdminWorkspaceBillingBody {
  connected: boolean
  reachable: boolean
  priceCents: number | null
  extraEmailCents: number | null
  extra: AdminExtraEmails
  customer: AdminBillingCustomer | null
  subscriptions: AdminBillingSubscription[]
  orders: AdminBillingOrder[]
  ordersMore: boolean
  totals: AdminBillingTotal[]
  usage: AdminBillingUsage[]
}

export interface AdminActivityRow {
  id: string
  at: string
  kind: string
  name: string
  path: string | null
  query: string | null
  surface: string | null
  via: string | null
  outcome: string | null
  subjectId: string | null
  workspaceId: string | null
  workspaceName: string | null
  ip: string | null
  countryCode: string | null
  city: string | null
  browser: string
  system: string
  device: string
}

export interface AdminActivityTarget {
  tag: string | null
  role: string | null
  label: string | null
  href: string | null
  name: string | null
  elementId: string | null
  type: string | null
  checked: boolean | null
  fields: string[]
}

export interface AdminActivityBody extends AdminActivityRow {
  userId: string
  userName: string | null
  userEmail: string | null
  title: string | null
  target: AdminActivityTarget | null
  details: unknown
  visitId: string | null
  viewId: string | null
  tabId: string | null
  sequence: number | null
  clientAt: string | null
  regionName: string | null
  timezone: string | null
  asnName: string | null
  userAgent: string
  around: AdminActivityRow[]
}

export interface AdminVisitBody extends AdminVisitRow, DashboardVisitSignals, DashboardVisitEdge {
  entry: boolean
  referrer: string | null
  previousPath: string | null
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmTerm: string | null
  utmContent: string | null
  countryName: string | null
  regionCode: string | null
  regionName: string | null
  postalCode: string | null
  latitude: number | null
  longitude: number | null
  timezone: string | null
  continentCode: string | null
  asnNumber: number | null
  asnName: string | null
  isEu: boolean | null
  placeSource: string | null
  userAgent: string
  browserName: string | null
  browserVersion: string | null
  engineName: string | null
  engineVersion: string | null
  osName: string | null
  osVersion: string | null
  deviceVendor: string | null
  deviceModel: string | null
  cpuArch: string | null
  language: string | null
  browserTimezone: string | null
  screenWidth: number | null
  screenHeight: number | null
  viewportWidth: number | null
  viewportHeight: number | null
  pixelRatio: number | null
  network: AdminVisitNetwork
}

export interface AdminVisitDay {
  day: string
  visits: number
  visitors: number
  people: number
}

export interface AdminVisitsSummary {
  from: string
  to: string
  visits: number
  visitors: number
  people: number
  signedIn: number
  bots: number
  visitsBefore: number
  visitorsBefore: number
  peopleBefore: number
  days: AdminVisitDay[]
  pages: AdminCount[]
  sources: AdminCount[]
  surfaces: AdminCount[]
  countries: AdminCount[]
  cities: AdminCount[]
  browsers: AdminCount[]
  systems: AdminCount[]
  devices: AdminCount[]
}

export interface AdminGrowth {
  total: number
  added: number
  addedBefore: number
}

export interface AdminOverviewEmails extends AdminSendingCounts {
  sentBefore: number
}

export interface AdminOverviewVisits {
  visits: number
  visitors: number
  people: number
  visitsBefore: number
}

export interface AdminOverviewDay {
  day: string
  people: number
  workspaces: number
  sent: number
  visits: number
}

export interface AdminSender extends AdminSendingCounts {
  workspaceId: string
  name: string | null
}

export interface AdminEmailsSummary extends AdminSendingBody {
  from: string
  to: string
  before: AdminSendingCounts
  senders: AdminSender[]
}

export interface AdminOverviewBody {
  from: string
  to: string
  people: AdminGrowth
  workspaces: AdminGrowth
  paid: number
  emails: AdminOverviewEmails
  visits: AdminOverviewVisits
  days: AdminOverviewDay[]
  plans: AdminCount[]
  senders: AdminSender[]
}

export interface AdminEmailEvent {
  status: string
  at: string
  detail: string
}

export interface AdminEmailAttachment {
  filename: string
  contentType: string | null
  size: number | null
}

export interface AdminEmailAutomation {
  automationId: string
  runId: string
  stepId: string
}

export interface AdminEmailBody extends AdminEmailRow {
  updatedAt: string
  plan: string | null
  owner: AdminWorkspaceOwner | null
  cc: string[]
  bcc: string[]
  replyTo: string | null
  html: string | null
  text: string | null
  headers: Record<string, string>
  tags: Record<string, string>
  attachments: AdminEmailAttachment[]
  templateId: string | null
  topicId: string | null
  broadcastId: string | null
  automation: AdminEmailAutomation | null
  providerId: string | null
  events: AdminEmailEvent[]
}
