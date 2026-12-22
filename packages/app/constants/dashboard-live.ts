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
import { m } from '@repo/messages/paraglide/messages'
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

export const DASHBOARD_NEVER = (): string => m['dashboard.live.never']()

export const DASHBOARD_NO_ANSWER = (): string => m['dashboard.live.noAnswer']()

export const DASHBOARD_FAILED_TITLE = (): string => m['dashboard.live.failedTitle']()

export const DASHBOARD_RETRY_LABEL = (): string => m['dashboard.live.retryLabel']()

export const DASHBOARD_NOT_LOADED_TITLE = (): string => m['dashboard.live.notLoadedTitle']()

export const DASHBOARD_NOT_LOADED_DESCRIPTION = (): string =>
  m['dashboard.live.notLoadedDescription']()

export const DASHBOARD_DOMAIN_LOOKS = (): Record<DashboardDomainStatus, DashboardStatusLook> => ({
  [DASHBOARD_DOMAIN_STATUSES.PENDING]: {
    label: m['dashboard.live.domainLooks.pending.label'](),
    badge: 'warning',
  },
  [DASHBOARD_DOMAIN_STATUSES.VERIFIED]: {
    label: m['dashboard.live.domainLooks.verified.label'](),
    badge: 'success',
  },
  [DASHBOARD_DOMAIN_STATUSES.FAILED]: {
    label: m['dashboard.live.domainLooks.failed.label'](),
    badge: 'danger',
  },
})

export const DASHBOARD_REGION_LABELS: Record<DashboardRegion, () => string> = {
  [DASHBOARD_REGIONS.US_EAST_1]: () => m['dashboard.live.regionLabels.usEast1'](),
  [DASHBOARD_REGIONS.EU_WEST_1]: () => m['dashboard.live.regionLabels.euWest1'](),
  [DASHBOARD_REGIONS.AP_NORTHEAST_1]: () => m['dashboard.live.regionLabels.apNortheast1'](),
}

export const DASHBOARD_EMAIL_LOOKS = (): Record<DashboardEmailStatus, DashboardStatusLook> => ({
  [DASHBOARD_EMAIL_STATUSES.QUEUED]: {
    label: m['dashboard.live.emailLooks.queued.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_EMAIL_STATUSES.SENT]: {
    label: m['dashboard.live.emailLooks.sent.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: {
    label: m['dashboard.live.emailLooks.delivered.label'](),
    badge: 'success',
  },
  [DASHBOARD_EMAIL_STATUSES.DELAYED]: {
    label: m['dashboard.live.emailLooks.delayed.label'](),
    badge: 'warning',
  },
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: {
    label: m['dashboard.live.emailLooks.bounced.label'](),
    badge: 'danger',
  },
  [DASHBOARD_EMAIL_STATUSES.OPENED]: {
    label: m['dashboard.live.emailLooks.opened.label'](),
    badge: 'info',
  },
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: {
    label: m['dashboard.live.emailLooks.clicked.label'](),
    badge: 'info',
  },
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: {
    label: m['dashboard.live.emailLooks.complained.label'](),
    badge: 'danger',
  },
  [DASHBOARD_EMAIL_STATUSES.FAILED]: {
    label: m['dashboard.live.emailLooks.failed.label'](),
    badge: 'danger',
  },
  [DASHBOARD_EMAIL_STATUSES.SCHEDULED]: {
    label: m['dashboard.live.emailLooks.scheduled.label'](),
    badge: 'info',
  },
  [DASHBOARD_EMAIL_STATUSES.CANCELED]: {
    label: m['dashboard.live.emailLooks.canceled.label'](),
    badge: 'neutral',
  },
})

export const DASHBOARD_ACCESS_LABELS: Record<DashboardKeyAccessLevel, () => string> = {
  [DASHBOARD_KEY_ACCESS.FULL]: () => m['dashboard.live.accessLabels.full'](),
  [DASHBOARD_KEY_ACCESS.SENDING]: () => m['dashboard.live.accessLabels.sending'](),
}

export const DASHBOARD_SECRET_DONE = (): string => m['dashboard.live.secretDone']()

export const DASHBOARD_BYTES_PER_GIGABYTE: number = 1_073_741_824

export const DASHBOARD_COMPACT_NUMBER: Intl.NumberFormat = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export const DASHBOARD_LIMIT_LABELS: Record<string, () => string> = {
  transactional: () => m['dashboard.live.limitLabels.transactional'](),
  marketing: () => m['dashboard.live.limitLabels.marketing'](),
  received: () => m['dashboard.live.limitLabels.received'](),
  contacts: () => m['dashboard.live.limitLabels.contacts'](),
  domains: () => m['dashboard.live.limitLabels.domains'](),
  members: () => m['dashboard.live.limitLabels.members'](),
  requests: () => m['dashboard.live.limitLabels.requests'](),
  storage: () => m['dashboard.live.limitLabels.storage'](),
}

export const DASHBOARD_STORAGE_LIMIT_ID: string = 'storage'

export const DASHBOARD_PLAN_SUMMARY_IDS: string[] = [
  'transactional',
  'contacts',
  'domains',
  'members',
]

export const DASHBOARD_UNLIMITED_WORD = (): string => m['dashboard.live.unlimitedWord']()

export const DASHBOARD_CENTS_PER_DOLLAR: number = 100

export const DASHBOARD_PLAN_SUFFIX: string = 'plan'

export const DASHBOARD_WORKSPACE_CAPTION = (): string => m['dashboard.live.workspaceCaption']()

export const DASHBOARD_WORKSPACE_LOADING = (): string => m['dashboard.live.workspaceLoading']()

export const DASHBOARD_WORKSPACE_FAILED = (): string => m['dashboard.live.workspaceFailed']()

export const DASHBOARD_WORKSPACE_FAILED_CAPTION = (): string =>
  m['dashboard.live.workspaceFailedCaption']()

export const DASHBOARD_RESET_LOCALE: string = 'en-GB'

export const DASHBOARD_RESET_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_MISSING_TITLE = (): string => m['dashboard.live.missingTitle']()

export const DASHBOARD_MISSING_ACTION = (): string => m['dashboard.live.missingAction']()

export const DASHBOARD_PAGE_STACK_CLASS: string = 'grid grid-cols-1 gap-8'

export const DASHBOARD_LOADING_TITLE = (): string => m['dashboard.live.loadingTitle']()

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

export const DASHBOARD_MOMENT_DAY: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
}

export const DASHBOARD_MOMENT_TIME: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
}

export const DASHBOARD_MOMENT_JOIN: string = ', '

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

export const DASHBOARD_WEEKDAY_TICKS = (): string[] => [
  m['dashboard.live.weekdayTicks.0'](),
  m['dashboard.live.weekdayTicks.1'](),
  m['dashboard.live.weekdayTicks.2'](),
  m['dashboard.live.weekdayTicks.3'](),
  m['dashboard.live.weekdayTicks.4'](),
  m['dashboard.live.weekdayTicks.5'](),
  m['dashboard.live.weekdayTicks.6'](),
]

export const DASHBOARD_WEEKDAY_NAMES = (): string[] => [
  m['dashboard.live.weekdayNames.0'](),
  m['dashboard.live.weekdayNames.1'](),
  m['dashboard.live.weekdayNames.2'](),
  m['dashboard.live.weekdayNames.3'](),
  m['dashboard.live.weekdayNames.4'](),
  m['dashboard.live.weekdayNames.5'](),
  m['dashboard.live.weekdayNames.6'](),
]

export const DASHBOARD_RATE_SCALE: number = 10_000

export const DASHBOARD_METRICS_TODAY = (): string => m['dashboard.live.metricsToday']()

export const DASHBOARD_AUTOMATION_LOOKS = (): Record<
  DashboardAutomationStatus,
  DashboardStatusLook
> => ({
  [DASHBOARD_AUTOMATION_STATUSES.DRAFT]: {
    label: m['dashboard.live.automationLooks.draft.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_AUTOMATION_STATUSES.ACTIVE]: {
    label: m['dashboard.live.automationLooks.active.label'](),
    badge: 'success',
  },
  [DASHBOARD_AUTOMATION_STATUSES.PAUSED]: {
    label: m['dashboard.live.automationLooks.paused.label'](),
    badge: 'warning',
  },
})

export const DASHBOARD_WAITING_LOOK = (): DashboardStatusLook => ({
  label: m['dashboard.live.waitingLook'](),
  badge: 'warning',
})

export const dashboardAutomationLook = (
  status: DashboardAutomationStatus,
  waiting: boolean | undefined,
): DashboardStatusLook =>
  waiting ? DASHBOARD_WAITING_LOOK() : DASHBOARD_AUTOMATION_LOOKS()[status]

export const DASHBOARD_MEMBERS_LIMIT_ID: string = 'members'

export const DASHBOARD_SOON = (): string => m['dashboard.live.soon']()

export const DASHBOARD_ASK_SUGGESTIONS = (): AskSuggestionData[] => [
  { id: 'bounced', label: m['dashboard.live.askSuggestions.bounced.label']() },
  { id: 'sent', label: m['dashboard.live.askSuggestions.sent.label']() },
  { id: 'domains', label: m['dashboard.live.askSuggestions.domains.label']() },
  { id: 'key', label: m['dashboard.live.askSuggestions.key.label']() },
]

export const DASHBOARD_VIEWER_LOADING = (): ShellUser => ({
  id: 'viewer',
  name: m['dashboard.live.viewerLoading.name'](),
  email: '',
})

export const DASHBOARD_VIEWER_FAILED = (): ShellUser => ({
  id: 'viewer',
  name: m['dashboard.live.viewerFailed.name'](),
  email: '',
})
