import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import {
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_REGIONS,
} from '@repo/api/constants/dashboard-sets'
import type { DashboardAutomationStatus } from '@repo/api/types/types/dashboard-automations'
import type {
  DashboardBroadcastStatus,
  DashboardDomainStatus,
  DashboardEmailStatus,
  DashboardKeyAccessLevel,
  DashboardRegion,
} from '@repo/api/types/types/dashboard-sets'
import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import type { DashboardLivePaces } from '@/types/interfaces/dashboard-live'
import type { AskSuggestionData } from '@repo/ui/types/interfaces/ask'
import type { ShellUser } from '@repo/ui/types/interfaces/shell'
import type { TimelineTone } from '@repo/ui/types/types/shell'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export const DASHBOARD_SEARCH_DELAY_MS: number = 250

export const DASHBOARD_LIVE_MS: DashboardLivePaces = {
  FAST: 5_000,
  STEADY: 15_000,
  SLOW: 60_000,
}

export const DASHBOARD_EMAIL_MOVING: readonly DashboardEmailStatus[] = [
  DASHBOARD_EMAIL_STATUSES.QUEUED,
  DASHBOARD_EMAIL_STATUSES.SENT,
  DASHBOARD_EMAIL_STATUSES.DELAYED,
]

export const DASHBOARD_BROADCAST_MOVING: readonly DashboardBroadcastStatus[] = [
  DASHBOARD_BROADCAST_STATUSES.SENDING,
  DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
]

export const DASHBOARD_LIST_LIMIT: number = 100

export const DASHBOARD_DAY_KEY_LENGTH: number = 10

export const DASHBOARD_NEVER: string = 'Never'

export const DASHBOARD_NO_ANSWER: string = 'No answer'

export const DASHBOARD_FAILED_TITLE: string = 'That did not work'

export const DASHBOARD_RETRY_LABEL: string = 'Try again'

export const DASHBOARD_NOT_LOADED_TITLE: string = 'Could not load'

export const DASHBOARD_NOT_LOADED_DESCRIPTION: string = 'The request failed.'

export const DASHBOARD_DOMAIN_LOOKS: Record<DashboardDomainStatus, DashboardStatusLook> = {
  [DASHBOARD_DOMAIN_STATUSES.PENDING]: { label: 'Pending', badge: 'warning' },
  [DASHBOARD_DOMAIN_STATUSES.VERIFIED]: { label: 'Verified', badge: 'success' },
  [DASHBOARD_DOMAIN_STATUSES.FAILED]: { label: 'Failed', badge: 'danger' },
}

export const DASHBOARD_REGION_LABELS: Record<DashboardRegion, string> = {
  [DASHBOARD_REGIONS.US_EAST_1]: 'North Virginia',
  [DASHBOARD_REGIONS.EU_WEST_1]: 'Ireland',
  [DASHBOARD_REGIONS.AP_NORTHEAST_1]: 'Tokyo',
}

export const DASHBOARD_EMAIL_LOOKS: Record<DashboardEmailStatus, DashboardStatusLook> = {
  [DASHBOARD_EMAIL_STATUSES.QUEUED]: { label: 'Queued', badge: 'neutral' },
  [DASHBOARD_EMAIL_STATUSES.SENT]: { label: 'Sent', badge: 'neutral' },
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: { label: 'Delivered', badge: 'success' },
  [DASHBOARD_EMAIL_STATUSES.DELAYED]: { label: 'Delayed', badge: 'warning' },
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: { label: 'Bounced', badge: 'danger' },
  [DASHBOARD_EMAIL_STATUSES.OPENED]: { label: 'Opened', badge: 'info' },
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: { label: 'Clicked', badge: 'info' },
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: { label: 'Complained', badge: 'danger' },
  [DASHBOARD_EMAIL_STATUSES.FAILED]: { label: 'Failed', badge: 'danger' },
  [DASHBOARD_EMAIL_STATUSES.SCHEDULED]: { label: 'Scheduled', badge: 'info' },
  [DASHBOARD_EMAIL_STATUSES.CANCELED]: { label: 'Cancelled', badge: 'neutral' },
}

export const DASHBOARD_ACCESS_LABELS: Record<DashboardKeyAccessLevel, string> = {
  [DASHBOARD_KEY_ACCESS.FULL]: 'Full access',
  [DASHBOARD_KEY_ACCESS.SENDING]: 'Sending access',
}

export const DASHBOARD_SECRET_DONE: string = 'Done'

export const DASHBOARD_BYTES_PER_GIGABYTE: number = 1_073_741_824

export const DASHBOARD_COMPACT_NUMBER: Intl.NumberFormat = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export const DASHBOARD_LIMIT_LABELS: Record<string, string> = {
  transactional: 'Emails',
  marketing: 'Marketing',
  received: 'Received',
  contacts: 'Contacts',
  domains: 'Domains',
  members: 'Members',
  requests: 'API requests',
  storage: 'Storage',
}

export const DASHBOARD_STORAGE_LIMIT_ID: string = 'storage'

export const DASHBOARD_PLAN_SUMMARY_IDS: string[] = ['transactional', 'domains', 'members']

export const DASHBOARD_UNLIMITED_WORD: string = 'unlimited'

export const DASHBOARD_CENTS_PER_DOLLAR: number = 100

export const DASHBOARD_PLAN_SUFFIX: string = 'plan'

export const DASHBOARD_WORKSPACE_CAPTION: string = 'Team workspace'

export const DASHBOARD_WORKSPACE_LOADING: string = 'Workspace'

export const DASHBOARD_WORKSPACE_FAILED: string = 'Workspace unavailable'

export const DASHBOARD_WORKSPACE_FAILED_CAPTION: string = 'Could not load'

export const DASHBOARD_RESET_LOCALE: string = 'en-GB'

export const DASHBOARD_RESET_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_MISSING_TITLE: string = 'Nothing here'

export const DASHBOARD_MISSING_ACTION: string = 'Back to the list'

export const DASHBOARD_PAGE_STACK_CLASS: string = 'grid grid-cols-1 gap-8'

export const DASHBOARD_LOADING_TITLE: string = 'Loading'

export const DASHBOARD_EVENT_PREFIX: string = 'email.'

export const DASHBOARD_PERCENT: number = 100

export const DASHBOARD_EMAIL_TONES: Record<DashboardEmailStatus, TimelineTone> = {
  [DASHBOARD_EMAIL_STATUSES.QUEUED]: TIMELINE_TONES.NEUTRAL,
  [DASHBOARD_EMAIL_STATUSES.SENT]: TIMELINE_TONES.NEUTRAL,
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: TIMELINE_TONES.SUCCESS,
  [DASHBOARD_EMAIL_STATUSES.DELAYED]: TIMELINE_TONES.WARNING,
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: TIMELINE_TONES.DANGER,
  [DASHBOARD_EMAIL_STATUSES.OPENED]: TIMELINE_TONES.INFO,
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: TIMELINE_TONES.INFO,
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: TIMELINE_TONES.DANGER,
  [DASHBOARD_EMAIL_STATUSES.FAILED]: TIMELINE_TONES.DANGER,
  [DASHBOARD_EMAIL_STATUSES.SCHEDULED]: TIMELINE_TONES.INFO,
  [DASHBOARD_EMAIL_STATUSES.CANCELED]: TIMELINE_TONES.NEUTRAL,
}

export const DASHBOARD_MOMENT_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
}

export const DASHBOARD_JSON_INDENT: number = 2

export const DASHBOARD_LEADING_SLASH: RegExp = /^\/+/

export const DASHBOARD_METRICS_LOCALE: string = 'en'

export const DASHBOARD_METRICS_TICK: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_METRICS_LABEL: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_WEEKDAY_ORDER: number[] = [1, 2, 3, 4, 5, 6, 0]

export const DASHBOARD_WEEKDAY_TICKS: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const DASHBOARD_WEEKDAY_NAMES: string[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

export const DASHBOARD_RATE_SCALE: number = 10_000

export const DASHBOARD_METRICS_TODAY: string = 'Today so far'

export const DASHBOARD_AUTOMATION_LOOKS: Record<DashboardAutomationStatus, DashboardStatusLook> = {
  [DASHBOARD_AUTOMATION_STATUSES.DRAFT]: { label: 'Draft', badge: 'neutral' },
  [DASHBOARD_AUTOMATION_STATUSES.ACTIVE]: { label: 'Active', badge: 'success' },
  [DASHBOARD_AUTOMATION_STATUSES.PAUSED]: { label: 'Paused', badge: 'warning' },
}

export const DASHBOARD_MEMBERS_LIMIT_ID: string = 'members'

export const DASHBOARD_SOON: string = 'Soon'

export const DASHBOARD_ASK_SUGGESTIONS: AskSuggestionData[] = [
  { id: 'bounced', label: 'Why did my last email bounce?' },
  { id: 'sent', label: 'How many emails did I send this week?' },
  { id: 'domains', label: 'Which domains are not verified yet?' },
  { id: 'key', label: 'Create an API key for production' },
]

export const DASHBOARD_VIEWER_LOADING: ShellUser = { id: 'viewer', name: 'Loading', email: '' }

export const DASHBOARD_VIEWER_FAILED: ShellUser = {
  id: 'viewer',
  name: 'Account unavailable',
  email: '',
}
