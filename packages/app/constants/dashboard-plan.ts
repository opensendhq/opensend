import {
  DASHBOARD_SERVICE_IDS,
  DASHBOARD_SERVICE_STATES,
} from '@repo/api/constants/dashboard-sets'
import type {
  DashboardServiceId,
  DashboardServiceState,
} from '@repo/api/types/types/dashboard-sets'
import { STATUS_KINDS } from '@repo/ui/constants/status'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import type { PlanUsageItem } from '@repo/ui/types/interfaces/plan-usage'
import type { StatusState } from '@repo/ui/types/interfaces/status'

const DASHBOARD_PLAN_NUMBER: Intl.NumberFormat = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const dashboardPlanCount = (value: number): string => DASHBOARD_PLAN_NUMBER.format(value)

const dashboardPlanGigabytes = (value: number): string => `${value} GB`

export const DASHBOARD_PLAN_TITLE: string = 'Growth plan'

export const DASHBOARD_PLAN_CAPTION: string = 'Resets 1 December 2026.'

export const DASHBOARD_PLAN_ITEMS: PlanUsageItem[] = [
  { id: 'transactional', label: 'Emails', used: 28402, limit: 30000, format: dashboardPlanCount },
  { id: 'marketing', label: 'Marketing', used: 8800, limit: 20000, format: dashboardPlanCount },
  { id: 'received', label: 'Received', used: 3184, limit: 10000, format: dashboardPlanCount },
  { id: 'contacts', label: 'Contacts', used: 2912, limit: 5000, format: dashboardPlanCount },
  { id: 'domains', label: 'Domains', used: 3, limit: 3, format: dashboardPlanCount },
  { id: 'members', label: 'Members', used: 6, limit: 10, format: dashboardPlanCount },
  { id: 'requests', label: 'API requests', used: 412906, limit: 1000000, format: dashboardPlanCount },
  { id: 'storage', label: 'Storage', used: 8.6, limit: 10, format: dashboardPlanGigabytes },
]

export const DASHBOARD_STATUS: StatusState = {
  kind: STATUS_KINDS.OPERATIONAL,
  label: () => 'All systems normal',
  tone: STATUS_TONES.GOOD,
  pulse: false,
}

const DASHBOARD_SERVICE_UP: StatusState = {
  kind: STATUS_KINDS.OPERATIONAL,
  label: () => 'Operational',
  tone: STATUS_TONES.GOOD,
  pulse: false,
}

export const DASHBOARD_STATUS_UNREACHABLE: StatusState = {
  kind: STATUS_KINDS.OUTAGE,
  label: () => 'API unreachable',
  tone: STATUS_TONES.BAD,
  pulse: false,
}

export const DASHBOARD_SERVICE_LABELS: Record<DashboardServiceId, string> = {
  [DASHBOARD_SERVICE_IDS.API]: 'API',
  [DASHBOARD_SERVICE_IDS.SENDING]: 'Sending',
  [DASHBOARD_SERVICE_IDS.RECEIVING]: 'Receiving',
  [DASHBOARD_SERVICE_IDS.WEBHOOKS]: 'Webhooks',
  [DASHBOARD_SERVICE_IDS.PAYMENTS]: 'Payments',
  [DASHBOARD_SERVICE_IDS.ASSISTANT]: 'Assistant',
  [DASHBOARD_SERVICE_IDS.IMAGES]: 'Image hosting',
}

export const DASHBOARD_SERVICE_LOOKS: Record<DashboardServiceState, StatusState> = {
  [DASHBOARD_SERVICE_STATES.OK]: DASHBOARD_SERVICE_UP,
  [DASHBOARD_SERVICE_STATES.OFF]: {
    kind: STATUS_KINDS.UNKNOWN,
    label: () => 'Not connected',
    tone: STATUS_TONES.MUTED,
    pulse: false,
  },
  [DASHBOARD_SERVICE_STATES.DEGRADED]: {
    kind: STATUS_KINDS.DEGRADED,
    label: () => 'Degraded',
    tone: STATUS_TONES.WARN,
    pulse: false,
  },
  [DASHBOARD_SERVICE_STATES.DOWN]: {
    kind: STATUS_KINDS.OUTAGE,
    label: () => 'Down',
    tone: STATUS_TONES.BAD,
    pulse: false,
  },
}

export const DASHBOARD_STATUS_DOWN: StatusState = {
  kind: STATUS_KINDS.OUTAGE,
  label: () => 'Sending is down',
  tone: STATUS_TONES.BAD,
  pulse: false,
}

export const DASHBOARD_STATUS_DEGRADED: StatusState = {
  kind: STATUS_KINDS.DEGRADED,
  label: () => 'Partly degraded',
  tone: STATUS_TONES.WARN,
  pulse: false,
}

export const DASHBOARD_STATUS_OFF: StatusState = {
  kind: STATUS_KINDS.UNKNOWN,
  label: () => 'Sending not connected',
  tone: STATUS_TONES.MUTED,
  pulse: false,
}
