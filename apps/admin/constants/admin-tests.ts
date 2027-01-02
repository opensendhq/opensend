import { ADMIN_TEST_PATHS } from '@/constants/admin-test-paths'
import type {
  AdminTestAccount,
  AdminTestAnswer,
  AdminTestList,
} from '@/types/interfaces/admin-tests'
import type { AdminDayValue } from '@/types/interfaces/admin-data'
import type { AdminHeaders } from '@/types/types/admin'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import { ADMIN_ACCESS } from '@repo/api/constants/admin-contract'
import type {
  AdminChange,
  AdminCount,
  AdminDomainEvent,
  AdminDomainRecord,
  AdminDomainRow,
  AdminEmailRow,
  AdminEmailsSummary,
  AdminMailboxRow,
  AdminReceivedRow,
  AdminSystemMailFeedRow,
  AdminSystemMailLetterBody,
  AdminSystemMailTotals,
  AdminSystemMailWaiting,
  AdminSystemMailsSummary,
  AdminBillingOrder,
  AdminBillingSubscription,
  AdminOverviewBody,
  AdminPlanNext,
  AdminVisitRow,
  AdminVisitsSummary,
  AdminWorkspaceBillingBody,
} from '@repo/api/types/interfaces/admin-contract'
import type { AdminUsageState } from '@repo/api/types/types/admin-contract'
import type { DataTableSlot } from '@repo/ui/types/types/ui'

export const ADMIN_TEST_ENV: string = 'VITE_PUBLIC_ADMIN_BACKEND_URL'

export const ADMIN_TEST_API: string = 'https://api-adm.example.test'

export const ADMIN_TEST_PANEL: string = 'https://adm.example.test'

export const ADMIN_TEST_LOCAL_PANEL: string = 'http://localhost:3333'

export const ADMIN_TEST_KEYED_TOKEN: string = 'eyJhbGciOiJSUzI1NiIsImtpZCI6InRlYW0ta2V5In0.e30.c2lnbmF0dXJl'

export const ADMIN_TEST_ACCESS_HEADER: string = 'Cf-Access-Jwt-Assertion'

export const ADMIN_TEST_TOKENLESS_ASKS: Record<string, string>[] = [
  {},
  { [ADMIN_TEST_ACCESS_HEADER]: 'not-a-token' },
]

export const ADMIN_TEST_CALL_URL: string = `${ADMIN_TEST_API}${ADMIN_API_PATHS.SESSION}`

export const ADMIN_TEST_SEARCH: string = '?range=week&q=a%20b&tags=x,y'

export const ADMIN_TEST_HASH: string = '#row-3'

export const ADMIN_TEST_HOUR_MS: number = 3_600_000

export const ADMIN_TEST_FLUSH_TURNS: number = 200

export const ADMIN_TEST_PENDING: symbol = Symbol('pending')

export const ADMIN_TEST_JSON: string = 'application/json'

export const ADMIN_TEST_HTML: string = 'text/html; charset=utf-8'

export const ADMIN_TEST_CONTENT_TYPE: string = 'content-type'

export const ADMIN_TEST_ACCESS_PAGE: string =
  '<html><body>Sign in with Cloudflare Access</body></html>'

export const ADMIN_TEST_RAW_MESSAGE: string = 'The Worker said this in its own words.'

export const ADMIN_TEST_PASSED: AdminHeaders = {
  [ADMIN_ACCESS.MARK_HEADER]: ADMIN_ACCESS.PASSED_VALUE,
}

export const ADMIN_TEST_JSON_PASSED: AdminHeaders = {
  [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON,
  [ADMIN_ACCESS.MARK_HEADER]: ADMIN_ACCESS.PASSED_VALUE,
}

export const ADMIN_TEST_MAYBE_MARK: string = 'maybe'

export const ADMIN_TEST_UNMARKED: AdminTestAnswer[] = [
  { body: '<html>Bad gateway</html>', status: 502, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML } },
  { body: '<html>Forbidden</html>', status: 403, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML } },
  { body: '<html>Welcome</html>', status: 200, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML } },
  { body: '{"email":"ada@example.test"}', status: 200, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON } },
  { body: '{"error":{"code":"admin_not_found"}}', status: 404, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON } },
  { body: null, status: 204, headers: {} },
  {
    body: '{}',
    status: 200,
    headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON, [ADMIN_ACCESS.MARK_HEADER]: ADMIN_TEST_MAYBE_MARK },
  },
]

export const ADMIN_TEST_MARKED: AdminTestAnswer[] = [
  { body: null, status: 204, headers: ADMIN_TEST_PASSED },
  { body: 'ok', status: 200, headers: { 'content-type': 'text/plain', ...ADMIN_TEST_PASSED } },
  { body: '<html>Oops</html>', status: 500, headers: { 'content-type': 'text/html', ...ADMIN_TEST_PASSED } },
]

export const ADMIN_TEST_UNMARKED_401_MARKS: AdminHeaders[] = [
  {},
  { [ADMIN_ACCESS.MARK_HEADER]: ADMIN_TEST_MAYBE_MARK },
]

export const ADMIN_TEST_ADA: AdminTestAccount = { email: 'ada@example.test', name: 'Ada' }

export const ADMIN_TEST_TYPED_ADDRESS: string = '  Ada@Example.TEST '

export const ADMIN_TEST_BAD_ADDRESSES: string[] = [
  '',
  'ada',
  'ada@',
  'ada@example',
  'a b@example.test',
  'name@mail.co/',
  'ada@example.test.',
  'ada@@example.test',
  'ada@exam ple.test',
  '.ada@example.test',
]

export const ADMIN_TEST_CODE: string = '123456'

export const ADMIN_TEST_UNKNOWN_KEY: string = 'errors.admin.notInTheCatalog'

export const ADMIN_TEST_SHELL: string = '<!DOCTYPE html><html><body>shell</body></html>'

export const ADMIN_TEST_SCRIPT: string = 'console.log(1)'

export const ADMIN_TEST_METHODS_REFUSED: string[] = ['POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH']

export const ADMIN_TEST_USER_ID: string = 'u_1'

export const ADMIN_TEST_ODD_ID: string = 'a b/c?d#e'

export const ADMIN_TEST_NOW: number = Date.UTC(2026, 11, 11, 12, 0, 0)

export const ADMIN_TEST_DAY: string = '2026-12-11'

export const ADMIN_TEST_MIDNIGHT: string = `${ADMIN_TEST_DAY}T00:00:00.000Z`

export const ADMIN_TEST_PLAN_NEXT: AdminPlanNext = {
  name: 'Starter',
  startsAt: ADMIN_TEST_MIDNIGHT,
}

export const ADMIN_TEST_BILLING: AdminWorkspaceBillingBody = {
  connected: true,
  reachable: true,
  priceCents: 6_000,
  extraEmailCents: 60,
  extra: { emails: 4_200, cents: 252, limit: 10_000 },
  customer: null,
  subscriptions: [],
  orders: [],
  ordersMore: false,
  totals: [],
  usage: [],
}

export const ADMIN_TEST_INVOICE: AdminBillingOrder = {
  id: 'in_1',
  at: ADMIN_TEST_MIDNIGHT,
  number: 'A-1',
  product: 'Pro',
  reason: 'subscription_cycle',
  status: 'paid',
  paid: true,
  currency: 'usd',
  totalCents: 3_620,
  refundedCents: 0,
}

export const ADMIN_TEST_INVOICE_STATES: Record<string, string> = {
  draft: 'Draft',
  open: 'Open',
  paid: 'Paid',
  uncollectible: 'Written off',
  void: 'Void',
  refunded: 'Refunded',
  partially_refunded: 'Partly refunded',
}

export const ADMIN_TEST_INVOICE_REASONS: Record<string, string> = {
  manual: 'Made by hand',
  subscription_create: 'First payment',
  subscription_cycle: 'Renewal',
  subscription_update: 'Plan change',
}

export const ADMIN_TEST_SUBSCRIPTION: AdminBillingSubscription = {
  id: 'sub_1',
  product: 'Pro',
  status: 'active',
  amountCents: 2_000,
  currency: 'usd',
  interval: 'month',
  startedAt: ADMIN_TEST_MIDNIGHT,
  periodStart: ADMIN_TEST_MIDNIGHT,
  periodEnd: ADMIN_TEST_MIDNIGHT,
  canceledAt: null,
  endsAt: null,
  endedAt: null,
  cancelReason: null,
}

export const ADMIN_TEST_USAGE_STATES: Record<AdminUsageState, string> = {
  reported: 'Reported',
  waiting: 'Waiting',
  lost: 'Not reported',
}

export const ADMIN_TEST_EARLIER_DAY: string = '2026-12-01'

export const ADMIN_TEST_MESSAGE_CALL: RegExp = /\bm\['([^']+)'\]/g

export const ADMIN_TEST_SOURCE_FILE: RegExp = /\.tsx?$/

export const ADMIN_TEST_COMPONENTS_FOLDER: string = 'components'

export const ADMIN_TEST_SEARCH_FIELD: RegExp = /<SearchField\b[\s\S]*?\/>/g

export const ADMIN_TEST_SEARCH_CLASS: string = 'className={SEARCH_TOOLBAR_CLASS}'

export const ADMIN_TEST_FILTER_MENU: RegExp = /<AdminFilterMenu\b/

export const ADMIN_TEST_LONE_FILTER: string = 'DashboardFilterSelect'

export const ADMIN_TEST_SOURCE_FOLDERS: string[] = [
  'app',
  'components',
  'constants',
  'hooks',
  'lib',
  'providers',
]

export const ADMIN_TEST_PANEL_GROUP: string = 'admin'

export const ADMIN_TEST_KEY_SEPARATOR: string = '.'

export const ADMIN_TEST_CATALOG: string = '../../../packages/messages/messages/en.json'

export const ADMIN_TEST_EM_DASH: RegExp = /[—–]/

export const ADMIN_TEST_PROTOTYPE_KEYS: string[] = ['constructor', 'toString', '__proto__', 'hasOwnProperty']

export const ADMIN_TEST_LIST: AdminTestList = { data: [], total: 0, limit: 25, offset: 0 }

export const ADMIN_TEST_DAY_VALUES: AdminDayValue[] = [
  { day: ADMIN_TEST_EARLIER_DAY, value: 5 },
  { day: 'nonsense', value: 9 },
  { day: ADMIN_TEST_DAY, value: 7 },
]

export const ADMIN_TEST_DAY_COUNTS: number[] = [5, 7]

export const ADMIN_TEST_SUMMARY: AdminVisitsSummary = {
  from: `${ADMIN_TEST_EARLIER_DAY}T00:00:00.000Z`,
  to: `${ADMIN_TEST_DAY}T12:00:00.000Z`,
  visits: 12,
  visitors: 6,
  people: 4,
  signedIn: 3,
  bots: 2,
  visitsBefore: 9,
  visitorsBefore: 5,
  peopleBefore: 3,
  days: [
    { day: ADMIN_TEST_EARLIER_DAY, visits: 5, visitors: 2, people: 2 },
    { day: ADMIN_TEST_DAY, visits: 7, visitors: 4, people: 3 },
  ],
  pages: [{ id: '/', count: 7 }],
  sources: [{ id: 'direct', count: 9 }],
  surfaces: [{ id: 'site', count: 12 }],
  countries: [{ id: 'DE', count: 8 }],
  cities: [{ id: 'Berlin, DE', count: 5 }],
  browsers: [],
  systems: [],
  devices: [],
}

export const ADMIN_TEST_MAIL_TOTALS: AdminSystemMailTotals = {
  emails: 40,
  delivered: 36,
  opened: 20,
  clicked: 10,
  delayed: 1,
  bounced: 2,
  complained: 1,
  suppressed: 0,
  failed: 1,
  problem: 3,
}

export const ADMIN_TEST_MAIL_NONE: AdminSystemMailTotals = {
  emails: 0,
  delivered: 0,
  opened: 0,
  clicked: 0,
  delayed: 0,
  bounced: 0,
  complained: 0,
  suppressed: 0,
  failed: 0,
  problem: 0,
}

export const ADMIN_TEST_MAIL_SUMMARY: AdminSystemMailsSummary = {
  from: `${ADMIN_TEST_EARLIER_DAY}T00:00:00.000Z`,
  to: `${ADMIN_TEST_DAY}T12:00:00.000Z`,
  totals: ADMIN_TEST_MAIL_TOTALS,
  before: { ...ADMIN_TEST_MAIL_NONE, emails: 20, delivered: 19, opened: 8, clicked: 3, bounced: 1 },
  days: [
    { ...ADMIN_TEST_MAIL_NONE, day: ADMIN_TEST_EARLIER_DAY, emails: 25, opened: 12, clicked: 6 },
    { ...ADMIN_TEST_MAIL_NONE, day: ADMIN_TEST_DAY, emails: 15, opened: 8, clicked: 4 },
  ],
  letters: [
    {
      ...ADMIN_TEST_MAIL_NONE,
      letter: 'sign-in-code',
      lastAt: `${ADMIN_TEST_DAY}T10:00:00.000Z`,
      emails: 30,
      delivered: 29,
      opened: 15,
      clicked: 6,
    },
    {
      ...ADMIN_TEST_MAIL_NONE,
      letter: 'letter-of-another-time',
      lastAt: `${ADMIN_TEST_DAY}T09:00:00.000Z`,
      emails: 6,
    },
    {
      ...ADMIN_TEST_MAIL_NONE,
      letter: 'payment-failed',
      lastAt: `${ADMIN_TEST_EARLIER_DAY}T09:00:00.000Z`,
      emails: 4,
      delivered: 2,
      bounced: 2,
    },
  ],
  clicks: [],
  readers: [],
  waiting: 7,
  givenUp: 1,
}

export const ADMIN_TEST_LETTER: AdminSystemMailLetterBody = {
  ...ADMIN_TEST_MAIL_TOTALS,
  letter: 'payment-failed',
  lastAt: `${ADMIN_TEST_DAY}T10:00:00.000Z`,
  subject: 'The payment for Acme did not go through',
  html: '<p>Open billing</p>',
  text: 'Open billing',
}

export const ADMIN_TEST_WAITING: AdminSystemMailWaiting = {
  id: 'ntc_1',
  letter: 'renewal-ahead',
  workspace: { id: 'ws_engines', name: 'Analytical Engines' },
  to: '',
  state: 'waiting',
  dueAt: `${ADMIN_TEST_DAY}T10:00:00.000Z`,
  tries: 0,
  updatedAt: `${ADMIN_TEST_EARLIER_DAY}T08:00:00.000Z`,
}

export const ADMIN_TEST_MAIL_EVENT: AdminSystemMailFeedRow = {
  id: 'evt_1',
  type: 'email.clicked',
  at: `${ADMIN_TEST_DAY}T10:00:00.000Z`,
  detail: null,
  url: 'https://app.example.test/billing',
  label: 'Open billing',
  client: 'Apple Mail',
  device: 'iPhone',
  os: 'iOS',
  via: 'human',
  country: 'XK',
  region: null,
  city: 'Pristina',
  ip: null,
  network: null,
  timezone: null,
  userAgent: null,
  first: true,
  mail: {
    id: 'sml_1',
    to: 'ada@example.com',
    letter: 'payment-failed',
    subject: 'The payment for Acme did not go through',
  },
}

export const ADMIN_TEST_MAIL_PROBLEMS: AdminCount[] = [
  { id: 'bounced', count: 2 },
  { id: 'failed', count: 1 },
  { id: 'complained', count: 1 },
]

export const ADMIN_TEST_MAIL_FIGURES: string[] = ['40', '36', '20', '10', '3', '7']

export const ADMIN_TEST_LETTER_FIGURES: string[] = ['40', '20', '10', '3']

export const ADMIN_TEST_MAIL_DAYS: number[][] = [
  [25, 12, 6],
  [15, 8, 4],
]

export const ADMIN_TEST_MAIL_LINES: number[] = [40, 20, 10]

export const ADMIN_TEST_TOP_LETTERS: AdminCount[] = [
  { id: 'sign-in-code', count: 30 },
  { id: 'letter-of-another-time', count: 6 },
  { id: 'payment-failed', count: 4 },
]

export const ADMIN_TEST_MOMENT_LENGTH: number = 40

export const ADMIN_TEST_LETTER_SEARCHES: [string, string[]][] = [
  ['PAYMENT-FAILED', ['payment-failed']],
  ['sign-in', ['sign-in-code']],
  ['another-time', ['letter-of-another-time']],
  ['month before the card', ['card-expiring']],
  ['nothing is called this', []],
]

export const ADMIN_TEST_OVERVIEW: AdminOverviewBody = {
  from: `${ADMIN_TEST_EARLIER_DAY}T00:00:00.000Z`,
  to: `${ADMIN_TEST_DAY}T12:00:00.000Z`,
  people: { total: 1200, added: 40, addedBefore: 25 },
  workspaces: { total: 900, added: 30, addedBefore: 31 },
  paid: 90,
  emails: {
    sent: 5000,
    delivered: 4900,
    opened: 2000,
    clicked: 300,
    bounced: 80,
    complained: 2,
    sentBefore: 4000,
  },
  visits: { visits: 12, visitors: 6, people: 4, visitsBefore: 9 },
  days: [],
  plans: [],
  senders: [],
}

export const ADMIN_TEST_SENDING: AdminEmailsSummary = {
  from: `${ADMIN_TEST_EARLIER_DAY}T00:00:00.000Z`,
  to: `${ADMIN_TEST_DAY}T12:00:00.000Z`,
  totals: { sent: 200, delivered: 160, opened: 240, clicked: 40, bounced: 10, complained: 1 },
  before: { sent: 90, delivered: 88, opened: 70, clicked: 6, bounced: 2, complained: 0 },
  days: [
    {
      day: ADMIN_TEST_EARLIER_DAY,
      sent: 150,
      delivered: 120,
      opened: 200,
      clicked: 30,
      bounced: 10,
      complained: 0,
    },
    {
      day: ADMIN_TEST_DAY,
      sent: 50,
      delivered: 40,
      opened: 40,
      clicked: 10,
      bounced: 0,
      complained: 1,
    },
  ],
  senders: [],
}

export const ADMIN_TEST_SENDING_FIGURES: string[][] = [
  ['sent', '200'],
  ['delivered', '160'],
  ['opened', '240'],
  ['clicked', '40'],
  ['bounced', '10'],
  ['complained', '1'],
]

export const ADMIN_TEST_SENDING_ROWS: number[][] = [
  [150, 200, 30],
  [50, 40, 10],
]

export const ADMIN_TEST_SENDING_SERIES: (string | number)[][] = [
  ['sent', 200],
  ['opened', 240],
  ['clicked', 40],
]

export const ADMIN_TEST_VISIT_ROWS: number[][] = [
  [5, 2],
  [7, 4],
]

export const ADMIN_TEST_VISIT_SERIES: (string | number)[][] = [
  ['visits', 12],
  ['visitors', 6],
]

export const ADMIN_TEST_COUNTRIES: string[] = ['DE', 'US']

export const ADMIN_TEST_COUNTRIES_MORE: string[] = ['DE', 'US', 'FR']

export const ADMIN_TEST_EMAIL_ROW: AdminEmailRow = {
  id: 'em_1',
  workspaceId: 'ws_acme',
  workspaceName: 'Acme Mail',
  createdAt: '2026-12-10T08:00:00.000Z',
  from: 'Acme <hello@acme.test>',
  to: ['reader@customer.test'],
  recipients: 3,
  subject: 'Welcome aboard',
  status: 'bounced',
  mode: 'test',
  domain: 'acme.test',
  origin: 'broadcast',
  scheduledAt: null,
}

export const ADMIN_TEST_DOMAIN_ROW: AdminDomainRow = {
  id: 'dom_1',
  name: 'acme.test',
  status: 'pending',
  region: 'eu-west-1',
  workspaceId: 'ws_1',
  workspaceName: 'Acme Mail',
  records: 3,
  recordsVerified: 2,
  receiving: true,
  createdAt: '2026-12-01T08:00:00.000Z',
}

export const ADMIN_TEST_RECORD: AdminDomainRecord = {
  id: 'rec_1',
  type: 'MX',
  host: 'send.acme.test',
  value: 'feedback-smtp.example.net',
  priority: 10,
  ttl: 'Auto',
  status: 'verified',
}

export const ADMIN_TEST_DOMAIN_EVENT: AdminDomainEvent = {
  id: '',
  title: 'Domain verified',
  at: '2026-12-02T08:00:00.000Z',
  status: 'failed',
  detail: 'DKIM is missing',
}

export const ADMIN_TEST_MAILBOX: AdminMailboxRow = {
  address: 'support@acme.test',
  received: 1234,
  spam: 2,
  firstAt: '2026-12-01T08:00:00.000Z',
  lastAt: '2026-12-10T08:00:00.000Z',
}

export const ADMIN_TEST_RECEIVED: AdminReceivedRow = {
  id: 'in_1',
  receivedAt: '2026-12-10T08:00:00.000Z',
  from: 'customer@elsewhere.test',
  fromName: 'A Customer',
  to: 'support@acme.test',
  subject: '',
  spam: true,
  size: 2048,
  files: 2,
  truncated: false,
}

export const ADMIN_TEST_CHANGE: AdminChange = {
  id: 'chg_1',
  at: '2026-12-10T09:00:00.000Z',
  adminEmail: 'ada@example.test',
  adminName: 'Ada',
  fields: [
    { field: 'name', from: 'Old', to: 'New' },
    { field: 'replyTo', from: '', to: 'help@x.test' },
    { field: 'requireTwoFactor', from: false, to: true },
  ],
}

export const ADMIN_TEST_BLANK_SLOT: DataTableSlot = { title: 'Nothing yet' }

export const ADMIN_TEST_NO_MATCH_SLOT: DataTableSlot = { title: 'No match' }

export const ADMIN_TEST_SENT_QUERY: string[][] = [
  ['q', 'ada lovelace'],
  ['limit', '25'],
  ['offset', '0'],
]

export const ADMIN_TEST_SHARE_IDS: string[] = ['DE', 'unknown']

export const ADMIN_TEST_SHARE_OPTIONS: string[][] = [
  ['any', 'Any'],
  ['DE', '<DE>'],
  ['unknown', '<unknown>'],
]

export const ADMIN_TEST_BAD_PERIODS: string[] = ['forever', 'WEEK', 'custom']

export const ADMIN_TEST_CUSTOM_QUERY: string = `range=custom&from=${ADMIN_TEST_EARLIER_DAY}&to=${ADMIN_TEST_DAY}`

export const ADMIN_TEST_BROKEN_CUSTOM: string[] = [
  'range=custom',
  `range=custom&from=${ADMIN_TEST_DAY}`,
  `range=custom&to=${ADMIN_TEST_DAY}`,
  `range=custom&from=${ADMIN_TEST_DAY}&to=${ADMIN_TEST_EARLIER_DAY}`,
  'range=custom&from=1.12.2026&to=11.12.2026',
  `range=custom&from=${ADMIN_TEST_EARLIER_DAY}&to=tomorrow`,
]

export const ADMIN_TEST_VISIT_ROW: AdminVisitRow = {
  id: 'vis_1',
  at: `${ADMIN_TEST_DAY}T10:00:00.000Z`,
  surface: 'site',
  path: ADMIN_TEST_PATHS.PRICING,
  userId: null,
  name: null,
  email: null,
  known: false,
  ip: '198.51.100.7',
  countryCode: 'DE',
  city: 'Berlin',
  browser: 'chrome',
  system: 'macos',
  device: 'desktop',
  referrerHost: null,
  bot: null,
  botReason: null,
}

export const ADMIN_TEST_VISIT_FIGURES: string[][] = [
  ['visits', '12'],
  ['visitors', '6'],
  ['signedIn', '3'],
  ['bots', '2'],
]
