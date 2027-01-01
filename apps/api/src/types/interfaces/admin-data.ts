import type { AdminPorts } from '#api/types/interfaces/admin'
import type { AdminSessionBody } from '#api/types/interfaces/admin-contract'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'
import type { AdminDefer } from '#api/types/types/admin'
import type {
  AdminChoice,
  AdminSignInMethod,
  AdminSystemMailHappening,
  AdminVisitKind,
} from '#api/types/types/admin-contract'
import type { DashboardNoticeOutcome } from '#api/types/types/dashboard-notices'

export interface AdminSqlStatements {
  USERS: string
  USERS_COUNT: string
  USERS_ORDER: string
  USER_SEARCH: string
  USER_VERIFIED: string
  USER_TWO_FACTOR: string
  USER_METHOD: string
  USER_NO_METHOD: string
  USER_SINCE: string
  USER_UNTIL: string
  USER_ID: string
  USER_SESSIONS: string
  USER_MEMBERSHIPS: string
  USER_VISIT_COUNT: string
  WORKSPACES: string
  WORKSPACES_COUNT: string
  WORKSPACES_ORDER: string
  WORKSPACE_SCOPE: string
  WORKSPACE_SEARCH: string
  WORKSPACE_PLAN: string
  WORKSPACE_NO_PLAN: string
  WORKSPACE_SINCE: string
  WORKSPACE_UNTIL: string
  WORKSPACE_ID: string
  WORKSPACE_OWNERS: string
  WORKSPACE_OWNERS_ORDER: string
  WORKSPACE_NAMES: string
  WORKSPACE_MEMBERS: string
  WORKSPACE_DOMAINS: string
  WORKSPACE_COUNTS: string
  WORKSPACE_SENDING: string
  WORKSPACE_SENT_EVER: string
  WORKSPACE_PLANS: string
  WORKSPACE_DAYS: string
  VISITS: string
  VISITS_COUNT: string
  VISITS_ORDER: string
  VISIT_SCOPE: string
  VISIT_SINCE: string
  VISIT_UNTIL: string
  VISIT_FIELD: string
  VISIT_FIELD_UNKNOWN: string
  VISIT_USER: string
  VISIT_PEOPLE: string
  VISIT_BOTS: string
  VISIT_SIGNED: string
  VISIT_UNSIGNED: string
  VISIT_NETWORK: string
  VISIT_SEARCH: string
  VISIT_ONE: string
  ACTIVITY: string
  ACTIVITY_COUNT: string
  ACTIVITY_ORDER: string
  ACTIVITY_USER: string
  ACTIVITY_SINCE: string
  ACTIVITY_UNTIL: string
  ACTIVITY_KIND: string
  ACTIVITY_SEARCH: string
  ACTIVITY_ONE: string
  ACTIVITY_BEFORE: string
  ACTIVITY_AFTER: string
  USAGE_REPORTS: string
  VISIT_KNOWN: string
  VISIT_NETWORK_TOTALS: string
  VISIT_ACCOUNTS: string
  VISIT_TOTALS: string
  VISIT_DAYS: string
  VISIT_SHARES: string
  VISIT_CITIES: string
  PEOPLE_COUNT: string
  PEOPLE_ADDED: string
  PEOPLE_DAYS: string
  SENDING_DAYS: string
  SENDING_TOTAL: string
  SENDERS: string
  EMAILS: string
  EMAILS_COUNT: string
  EMAILS_ORDER: string
  EMAIL_SCOPE: string
  EMAIL: string
  EMAIL_WORKSPACE: string
  EMAIL_AUTOMATED: string
  EMAIL_BROADCAST: string
  EMAIL_DIRECT: string
  EMAIL_SEARCH: string
  EMAIL_STATUS: string
  EMAIL_MODE: string
  EMAIL_SINCE: string
  EMAIL_UNTIL: string
  SYSTEM_MAILS: string
  SYSTEM_MAILS_COUNT: string
  SYSTEM_MAILS_ORDER: string
  SYSTEM_MAIL_SCOPE: string
  SYSTEM_MAIL_SEARCH: string
  SYSTEM_MAIL_LETTER: string
  SYSTEM_MAIL_RECIPIENT: string
  SYSTEM_MAIL_WORKSPACE: string
  SYSTEM_MAIL_SINCE: string
  SYSTEM_MAIL_UNTIL: string
  SYSTEM_MAIL: string
  SYSTEM_MAIL_EVENTS: string
  SYSTEM_MAIL_KEEP: string
  SYSTEM_MAIL_SETTLE: string
  SYSTEM_MAIL_TOTALS: string
  SYSTEM_MAIL_GROUPS: string
  SYSTEM_MAIL_GROUPS_BY: string
  SYSTEM_MAIL_FEED: string
  SYSTEM_MAIL_FEED_COUNT: string
  SYSTEM_MAIL_FEED_ORDER: string
  SYSTEM_MAIL_FEED_SCOPE: string
  SYSTEM_MAIL_FEED_TYPES: string
  SYSTEM_MAIL_FEED_SEARCH: string
  SYSTEM_MAIL_FEED_SINCE: string
  SYSTEM_MAIL_FEED_UNTIL: string
  SYSTEM_MAIL_CLICKS: string
  SYSTEM_MAIL_CLICKS_LINKED: string
  SYSTEM_MAIL_CLICKS_BY: string
  SYSTEM_MAIL_READERS: string
  SYSTEM_MAIL_READERS_BY: string
  SYSTEM_MAIL_WAITING: string
  SYSTEM_MAIL_WAITING_COUNT: string
  SYSTEM_MAIL_WAITING_SCOPE: string
  SYSTEM_MAIL_WAITING_ADDRESSED: string
  SYSTEM_MAIL_WAITING_OUTCOME: string
  SYSTEM_MAIL_WAITING_WORKSPACE: string
  SYSTEM_MAIL_WAITING_SEARCH: string
  SYSTEM_MAIL_WAITING_NEXT: string
  SYSTEM_MAIL_WAITING_LAST: string
  SYSTEM_MAIL_OUTCOMES: string
  SYSTEM_MAIL_OUTCOMES_BY: string
  OWNER_TWO_FACTOR: string
  CHANGES: string
  CHANGE_INSERT: string
  WORKSPACE_EDIT_TARGET: string
  WORKSPACE_EDIT: string
  WORKSPACE_EDIT_WHERE: string
  WORKSPACE_NAMED: string
  USER_EDIT_TARGET: string
  USER_EDIT: string
  USER_EDIT_WHERE: string
  USER_SET_NAME: string
  USER_SET_EMAIL: string
  USER_GUARD_NAME: string
  USER_GUARD_EMAIL: string
  USER_EMAIL_TAKEN: string
  USER_FREE_EMAIL: string
  MEMBER_NAMES: string
  MEMBER_EMAILS: string
  USER_PROVIDERS_DROP: string
  USER_SESSIONS_DROP: string
  USER_TWO_FACTOR_ON: string
  TWO_FACTOR_KEYS_DROP: string
  TWO_FACTOR_MEMBERS_OFF: string
  TWO_FACTOR_PROVIDERS_DROP: string
  TWO_FACTOR_SESSIONS_DROP: string
  TWO_FACTOR_OFF: string
  DOMAINS: string
  DOMAINS_COUNT: string
  DOMAINS_ORDER: string
  DOMAIN_SCOPE: string
  DOMAIN_SEARCH: string
  DOMAIN_STATUS: string
  DOMAIN_REGION: string
  DOMAIN_RECEIVING: string
  DOMAIN_NOT_RECEIVING: string
  DOMAIN_WORKSPACE: string
  DOMAIN_SINCE: string
  DOMAIN_UNTIL: string
  DOMAIN_ID: string
  DOMAIN_SENDING: string
  DOMAIN_SENT_EVER: string
  DOMAIN_KEYS: string
  DOMAIN_RECEIVED: string
  MAILBOXES: string
  MAILBOXES_COUNT: string
  MAILBOXES_COUNT_END: string
  MAILBOXES_ORDER: string
  MAILBOX_SCOPE: string
  MAILBOX_GROUP: string
  MAILBOX_SEARCH: string
  MAILBOX_SPAM: string
  MAILBOX_NO_SPAM: string
  MAILBOX_SINCE: string
  MAILBOX_UNTIL: string
  MAILBOX_ONE: string
  RECEIVED: string
  RECEIVED_COUNT: string
  RECEIVED_ORDER: string
  RECEIVED_MAILBOX: string
  RECEIVED_SEARCH: string
  RECEIVED_SPAM: string
  RECEIVED_NOT_SPAM: string
  RECEIVED_FILES: string
  RECEIVED_NO_FILES: string
  WHERE: string
  AND: string
  MARK: string
  LIST: string
  CLOSE: string
}

export interface AdminVisitFields {
  COUNTRY: string
  BROWSER: string
  SYSTEM: string
  DEVICE: string
  SURFACE: string
  PATH: string
  SOURCE: string
}

export interface AdminClause {
  sql: string
  values: unknown[]
}

export interface AdminPage {
  limit: number
  offset: number
}

export interface AdminSpan {
  from: number
  to: number
}

export interface AdminWindow extends AdminSpan {
  earlier: AdminSpan
  days: string[]
}

export interface AdminUsersInput extends AdminPage {
  search: string
  method: AdminSignInMethod | null
  verified: AdminChoice | null
  twoFactor: AdminChoice | null
  window: AdminWindow | null
}

export interface AdminWorkspacesInput extends AdminPage {
  search: string
  plan: string
  window: AdminWindow | null
}

export interface AdminVisitsInput extends AdminPage {
  window: AdminWindow
  search: string
  kind: AdminVisitKind
  signed: AdminChoice | null
  surface: string
  network: string
  country: string
  browser: string
  system: string
  device: string
}

export interface AdminReadRequest {
  db: DashboardSqlDatabase
  files: DashboardFilesPort | null
  query: URLSearchParams
  id: string
  params: Record<string, string>
  now: number
  ports: AdminPorts | null
}

export interface AdminDomainsInput extends AdminPage {
  search: string
  status: string
  region: string
  receiving: AdminChoice | null
  workspace: string
  window: AdminWindow | null
}

export interface AdminMailboxesInput extends AdminPage {
  search: string
  spam: AdminChoice | null
  window: AdminWindow | null
}

export interface AdminReceivedInput extends AdminPage {
  search: string
  mailbox: string
  spam: AdminChoice | null
  files: AdminChoice | null
  window: AdminWindow | null
}

export interface AdminDomainRecordRow {
  id: string
  workspaceId: string
  createdAt: unknown
  updatedAt: unknown
  data: string
  workspaceName: unknown
  plan: unknown
}

export interface AdminDomainReceivedRecord {
  messages: unknown
  mailboxes: unknown
  spam: unknown
  lastAt: unknown
}

export interface AdminMailboxRecord {
  address: unknown
  received: unknown
  spam: unknown
  firstAt: unknown
  lastAt: unknown
}

export interface AdminReceivedRecord {
  id: string
  createdAt: unknown
  sender: unknown
  senderName: unknown
  recipient: unknown
  subject: unknown
  spam: unknown
  size: unknown
  truncated: unknown
  files: unknown
}

export interface AdminUserRecord {
  id: string
  name: string
  email: string
  verified: number
  twoFactor: number
  admin: number
  createdAt: number
  updatedAt: number
  workspaces: number
  lastSeenAt: number | null
  providers: string | null
}

export interface AdminSessionRecord {
  id: string
  createdAt: number
  updatedAt: number
  expiresAt: number
  address: string | null
  agent: string | null
}

export interface AdminMembershipRecord {
  workspaceId: string
  joinedAt: number
  role: unknown
  status: unknown
  lastActiveAt: unknown
  workspaceName: unknown
  plan: unknown
}

export interface AdminWorkspaceRecord {
  id: string
  createdAt: number
  updatedAt: number
  data: string
  members: number
  domains: number
}

export interface AdminOwnerRecord {
  workspaceId: string
  userId: unknown
  name: unknown
  email: unknown
}

export interface AdminNameRecord {
  id: string
  name: unknown
}

export interface AdminMemberRecord {
  id: string
  createdAt: number
  data: string
}

export interface AdminDomainRecord {
  id: string
  createdAt: number
  name: unknown
  status: unknown
  region: unknown
}

export interface AdminCountRecord {
  id: unknown
  count: unknown
}

export interface AdminSendingCountsRecord {
  sent: number | null
  delivered: number | null
  opened: number | null
  clicked: number | null
  bounced: number | null
  complained: number | null
}

export interface AdminSendingRecord extends AdminSendingCountsRecord {
  day: string | null
}

export interface AdminSenderRecord extends AdminSendingCountsRecord {
  id: string
}

export interface AdminUsageReportRecord {
  id: string
  createdAt: number
  data: string
}

export interface AdminBillingAsk {
  timeout: number
  maxNetworkRetries: number
}

export interface AdminActivityRecord {
  id: string
  createdAt: number
  data: string
  name?: string | null
  email?: string | null
}

export interface AdminUserActivityInput extends AdminPage {
  userId: string
  search: string
  kind: string
  window: AdminWindow | null
}

export interface AdminVisitRecord {
  id: string
  createdAt: number
  data: string
  name: string | null
  email: string | null
}

export interface AdminVisitTotalsRecord {
  visits: unknown
  visitors: unknown
  people: unknown
  signedIn: unknown
  bots: unknown
}

export interface AdminVisitTotals {
  visits: number
  visitors: number
  people: number
  signedIn: number
  bots: number
}

export interface AdminVisitDayRecord {
  day: string
  visits: unknown
  visitors: unknown
  people: unknown
}

export interface AdminVisitNetworkRecord {
  visits: unknown
  firstAt: unknown
  lastAt: unknown
}

export interface AdminVisitAccountRecord {
  userId: unknown
  visits: unknown
  lastAt: unknown
  name: string | null
  email: string | null
}

export interface AdminKnownRecord {
  ip: unknown
}

export interface AdminDayRecord {
  day: string
  count: number
}

export interface AdminLogEventNames {
  READ: string
  CHANGED: string
  NOTICE_UNSENT: string
  BILLING_UNREACHABLE: string
}

export interface AdminEmailsInput extends AdminPage {
  search: string
  status: string
  mode: string
  origin: string
  workspace: string
  window: AdminWindow | null
}

export interface AdminSystemMailsInput extends AdminPage {
  search: string
  letter: string
  happened: AdminSystemMailHappening | null
  recipient: string
  workspace: string
  window: AdminWindow | null
}

export interface AdminSystemMailFeedInput extends AdminPage {
  search: string
  happened: AdminSystemMailHappening | null
  window: AdminWindow | null
}

export interface AdminSystemMailWaitingInput extends AdminPage {
  search: string
  state: DashboardNoticeOutcome
  workspace: string
}

export interface AdminSystemMailTotalsRecord {
  emails: unknown
  delivered: unknown
  opened: unknown
  clicked: unknown
  delayed: unknown
  bounced: unknown
  complained: unknown
  suppressed: unknown
  failed: unknown
  problem: unknown
  lastAt: unknown
}

export interface AdminSystemMailGroupRecord extends AdminSystemMailTotalsRecord {
  day: unknown
  letter: unknown
}

export interface AdminSystemMailFeedRecord extends AdminSystemMailEventRecord {
  mailId: string
  recipient: unknown
  letter: unknown
  subject: unknown
}

export interface AdminSystemMailClickRecord {
  letter: unknown
  url: unknown
  label: unknown
  clicks: unknown
  lastAt: unknown
}

export interface AdminSystemMailWaitingRecord {
  id: string
  workspaceId: string
  workspaceName: unknown
  updatedAt: unknown
  kind: unknown
  recipient: unknown
  dueAt: unknown
  tries: unknown
}

export interface AdminSystemMailRecord {
  id: string
  workspaceId: unknown
  workspaceName: unknown
  createdAt: unknown
  letter: unknown
  recipient: unknown
  subject: unknown
  outcome: unknown
  sent: unknown
  delivered: unknown
  delayed: unknown
  bounced: unknown
  complained: unknown
  failed: unknown
  suppressed: unknown
  opens: unknown
  clicks: unknown
  lastEventAt: unknown
}

export interface AdminSystemMailDetailRecord {
  id: string
  workspaceName: unknown
  createdAt: unknown
  updatedAt: unknown
  data: string
}

export interface AdminSystemMailEventRecord {
  id: string
  data: string
}

export interface AdminEmailRecord {
  id: string
  workspaceId: string
  workspaceName: unknown
  createdAt: unknown
  sender: unknown
  recipients: unknown
  recipientCount: unknown
  subject: unknown
  status: unknown
  mode: unknown
  domain: unknown
  broadcastId: unknown
  automated: unknown
  scheduledAt: unknown
}

export interface AdminChangeRecord {
  id: string
  createdAt: unknown
  adminEmail: unknown
  adminName: unknown
  fields: unknown
}

export interface AdminOwnerTwoFactorRecord {
  twoFactor: unknown
}

export interface AdminEditField {
  path: string
  flag: boolean
}

export interface AdminEditSides {
  BEFORE: 'before'
  AFTER: 'after'
  BODY: 'body'
}

export interface AdminChangeRequest {
  db: DashboardSqlDatabase
  id: string
  text: string
  now: number
  admin: AdminSessionBody
  ports: AdminPorts | null
  defer: AdminDefer
}

export interface AdminChangeResult {
  body: unknown
  fields: string[]
}

export interface AdminEditStatements {
  guards: string[]
  guardValues: unknown[]
  sets: string[]
  setValues: unknown[]
}

export interface AdminEmailDetailRecord {
  id: string
  workspaceId: string
  createdAt: unknown
  updatedAt: unknown
  data: string
  workspaceName: unknown
  plan: unknown
}
