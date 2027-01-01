import type {
  AdminPageParams,
  AdminQueryKeys,
} from '@/types/interfaces/admin-data'
import type {
  AdminDomainTabs,
  AdminLetterTabs,
  AdminSendTabs,
  AdminSendsTabs,
  AdminSystemMailTabs,
  AdminSystemMailsTabs,
  AdminTimeKinds,
  AdminUserTabs,
  AdminVisitTabs,
  AdminVisitsTabs,
  AdminWorkspaceTabs,
} from '@/types/interfaces/admin-sets'
import { ADMIN_SPAN_PRESETS, ADMIN_TIME_DEFAULT } from '@repo/api/constants/admin-ranges'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { ADMIN_QUERY, ADMIN_UNKNOWN } from '@repo/api/constants/admin-contract'
import type { AdminSendingCounts } from '@repo/api/types/interfaces/admin-contract'
import type { ListTimeNames } from '@repo/app/types/interfaces/list-params'
import { DASHBOARD_VISIT_BROWSERS } from '@repo/api/constants/dashboard-visits'
import type { TimePreset } from '@repo/api/types/types/ranges'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'

export const ADMIN_QUERY_SCOPE: string = 'admin'

export const ADMIN_QUERY_KEYS: AdminQueryKeys = {
  OVERVIEW: 'overview',
  USERS: 'users',
  USER: 'user',
  USER_VISITS: 'user-visits',
  WORKSPACES: 'workspaces',
  WORKSPACE: 'workspace',
  VISITS: 'visits',
  VISITS_SUMMARY: 'visits-summary',
  VISIT: 'visit',
  EMAILS: 'emails',
  EMAILS_SUMMARY: 'emails-summary',
  EMAIL: 'email',
  SYSTEM_MAILS: 'system-mails',
  SYSTEM_MAILS_SUMMARY: 'system-mails-summary',
  SYSTEM_MAILS_WAITING: 'system-mails-waiting',
  SYSTEM_MAIL_EVENTS: 'system-mail-events',
  SYSTEM_MAIL: 'system-mail',
  LETTER: 'letter',
  DOMAINS: 'domains',
  DOMAIN: 'domain',
  DOMAIN_MAILBOXES: 'domain-mailboxes',
  MAILBOX: 'mailbox',
  DOMAIN_RECEIVED: 'domain-received',
  USER_ACTIVITY: 'user-activity',
  ACTIVITY: 'activity',
  WORKSPACE_BILLING: 'workspace-billing',
}

export const ADMIN_PAGE_PARAMS: AdminPageParams = {
  PAGE: 'page',
  SIZE: 'size',
  TAB: 'tab',
}

export const ADMIN_SEARCH_DELAY_MS: number = 250

export const ADMIN_FILTER_ANY: string = 'any'

export const ADMIN_TIME_KINDS: AdminTimeKinds = {
  PERIOD: 'period',
  SPAN: 'span',
}

export const ADMIN_PERIOD_DEFAULT: TimeFilterValues = {
  range: ADMIN_TIME_DEFAULT,
  from: '',
  to: '',
}

export const ADMIN_SPAN_DEFAULT: TimeFilterValues = {
  range: TIME_RANGES.ALL,
  from: '',
  to: '',
}

export const ADMIN_SPAN_CHOICES: TimePreset[] = [...ADMIN_SPAN_PRESETS, TIME_RANGES.ALL]

export const ADMIN_USER_TABS: AdminUserTabs = {
  OVERVIEW: 'overview',
  WORKSPACES: 'workspaces',
  PROFILE: 'profile',
  SESSIONS: 'sessions',
  VISITS: 'visits',
  ACTIVITY: 'activity',
  MAIL: 'mail',
}

export const ADMIN_WORKSPACE_TABS: AdminWorkspaceTabs = {
  OVERVIEW: 'overview',
  USAGE: 'usage',
  MEMBERS: 'members',
  EMAILS: 'emails',
  MAIL: 'mail',
  DOMAINS: 'domains',
  SENDING: 'sending',
  BILLING: 'billing',
  SETTINGS: 'settings',
}

export const ADMIN_TIME_NAMES: ListTimeNames = {
  RANGE: ADMIN_QUERY.RANGE,
  FROM: ADMIN_QUERY.FROM,
  TO: ADMIN_QUERY.TO,
}

export const ADMIN_DOMAIN_TABS: AdminDomainTabs = {
  OVERVIEW: 'overview',
  RECORDS: 'records',
  MAILBOXES: 'mailboxes',
  RECEIVED: 'received',
  SENDING: 'sending',
  EVENTS: 'events',
}

export const ADMIN_SYSTEM_MAIL_TABS: AdminSystemMailTabs = {
  OVERVIEW: 'overview',
  PREVIEW: 'preview',
  TEXT: 'text',
  EVENTS: 'events',
  CLICKS: 'clicks',
  JSON: 'json',
}

export const ADMIN_SYSTEM_MAILS_TABS: AdminSystemMailsTabs = {
  OVERVIEW: 'overview',
  EMAILS: 'emails',
  EVENTS: 'events',
  LETTERS: 'letters',
  SCHEDULED: 'scheduled',
}

export const ADMIN_SYSTEM_MAILS_SUMMED_TABS: string[] = [
  ADMIN_SYSTEM_MAILS_TABS.OVERVIEW,
  ADMIN_SYSTEM_MAILS_TABS.LETTERS,
]

export const ADMIN_LETTER_TABS: AdminLetterTabs = {
  OVERVIEW: 'overview',
  PREVIEW: 'preview',
  TEXT: 'text',
  EMAILS: 'emails',
}

export const ADMIN_LETTERS_TOP: number = 8

export const ADMIN_NEXT_MAIL_SIZE: number = 10

export const ADMIN_SEND_TABS: AdminSendTabs = {
  OVERVIEW: 'overview',
  PREVIEW: 'preview',
  TEXT: 'text',
  EVENTS: 'events',
  DETAILS: 'details',
  JSON: 'json',
}

export const ADMIN_VISITS_TABS: AdminVisitsTabs = {
  OVERVIEW: 'overview',
  LIST: 'list',
}

export const ADMIN_SENDS_TABS: AdminSendsTabs = {
  OVERVIEW: 'overview',
  LIST: 'list',
}

export const ADMIN_VISIT_TABS: AdminVisitTabs = {
  OVERVIEW: 'overview',
  PLACE: 'place',
  DEVICE: 'device',
  SOURCE: 'source',
  NETWORK: 'network',
}

export const ADMIN_NETWORK_RANGE: string = TIME_RANGES.YEAR

export const ADMIN_NETWORK_PAGE_SIZE: number = 10

export const ADMIN_DAY_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
}

export const ADMIN_MOMENT_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
}

export const ADMIN_TICK_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
}

export const ADMIN_TOOLTIP_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
}

export const ADMIN_SHARE_FORMAT: Intl.NumberFormatOptions = {
  style: 'percent',
  maximumFractionDigits: 1,
}

export const ADMIN_DAY_START: string = 'T00:00:00.000Z'

export const ADMIN_LIST_JOIN: string = ', '

export const ADMIN_NAME_JOIN: string = ' '

export const ADMIN_NO_KINDS: string[] = [DASHBOARD_VISIT_BROWSERS.OTHER, ADMIN_UNKNOWN]

export const ADMIN_REGION_TYPE: Intl.DisplayNamesOptions = { type: 'region' }

export const ADMIN_STACK_CLASS: string = 'grid grid-cols-1 gap-6'

export const ADMIN_FORM_WAIT_CLASS: string = 'rounded-surface h-96 w-full'

export const ADMIN_TILES_CLASS: string = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'

export const ADMIN_PANELS_CLASS: string = 'grid gap-4 lg:grid-cols-2'

export const ADMIN_SHARES_CLASS: string = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4'

export const ADMIN_CARD_CLASS: string = 'bg-card rounded-surface border p-6'

export const ADMIN_TITLE_CLASS: string = 'flex flex-wrap items-center gap-x-3 gap-y-2'

export const ADMIN_METERS_CLASS: string = 'grid gap-x-8 gap-y-5 sm:grid-cols-2'

export const ADMIN_COUNTS_COLUMNS: number = 3

export const ADMIN_FACTS_COLUMNS: number = 4

export const ADMIN_CHART_HEIGHT: number = 220

export const ADMIN_ENGAGEMENTS: (keyof AdminSendingCounts)[] = ['opened', 'clicked']

export const ADMIN_FACTS_WAIT_CLASS: string = 'rounded-surface h-44 w-full'

export const ADMIN_PART_WAIT_CLASS: string = 'rounded-surface h-64 w-full'

export const ADMIN_FOUR_TILES_CLASS: string = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4'

export const ADMIN_CHART_ACCENT: string | null = null

export const ADMIN_UNEVEN_PANELS_CLASS: string = 'grid items-start gap-4 lg:grid-cols-2'

export const ADMIN_TIGHT_STACK_CLASS: string = 'grid grid-cols-1 gap-4'

export const ADMIN_MONEY_FORMAT: Intl.NumberFormatOptions = { style: 'currency' }

export const ADMIN_CENTS_PER_UNIT: number = 100

export const ADMIN_PLAN_CURRENCY: string = 'usd'

export const ADMIN_JSON_INDENT: number = 2

export const ADMIN_OFFSET_MINUTES_PER_HOUR: number = 60

export const ADMIN_OFFSET_PAD: number = 2

export const ADMIN_OFFSET_ZERO: string = '0'
