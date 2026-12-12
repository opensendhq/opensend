import {
  DASHBOARD_SERVICE_IDS,
  DASHBOARD_SERVICE_STATES,
} from '@repo/api/constants/dashboard-sets'
import type {
  DashboardServiceId,
  DashboardServiceState,
} from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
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

export const DASHBOARD_PLAN_TITLE = (): string => m['dashboard.plan.title']()

export const DASHBOARD_PLAN_CAPTION = (): string => m['dashboard.plan.caption']()

export const DASHBOARD_PLAN_ITEMS = (): PlanUsageItem[] => [
  { id: 'transactional', label: m['dashboard.plan.items.transactional.label'](), used: 28402, limit: 30000, format: dashboardPlanCount },
  { id: 'marketing', label: m['dashboard.plan.items.marketing.label'](), used: 8800, limit: 20000, format: dashboardPlanCount },
  { id: 'received', label: m['dashboard.plan.items.received.label'](), used: 3184, limit: 10000, format: dashboardPlanCount },
  { id: 'contacts', label: m['dashboard.plan.items.contacts.label'](), used: 2912, limit: 5000, format: dashboardPlanCount },
  { id: 'domains', label: m['dashboard.plan.items.domains.label'](), used: 3, limit: 3, format: dashboardPlanCount },
  { id: 'members', label: m['dashboard.plan.items.members.label'](), used: 6, limit: 10, format: dashboardPlanCount },
  { id: 'requests', label: m['dashboard.plan.items.requests.label'](), used: 412906, limit: 1000000, format: dashboardPlanCount },
  { id: 'storage', label: m['dashboard.plan.items.storage.label'](), used: 8.6, limit: 10, format: dashboardPlanGigabytes },
]

export const DASHBOARD_STATUS: StatusState = {
  kind: STATUS_KINDS.OPERATIONAL,
  label: () => m['dashboard.plan.status.label'](),
  tone: STATUS_TONES.GOOD,
  pulse: false,
}

const DASHBOARD_SERVICE_UP: StatusState = {
  kind: STATUS_KINDS.OPERATIONAL,
  label: () => m['dashboard.plan.serviceUp.label'](),
  tone: STATUS_TONES.GOOD,
  pulse: false,
}

export const DASHBOARD_STATUS_UNREACHABLE: StatusState = {
  kind: STATUS_KINDS.OUTAGE,
  label: () => m['dashboard.plan.statusUnreachable.label'](),
  tone: STATUS_TONES.BAD,
  pulse: false,
}

export const DASHBOARD_SERVICE_LABELS: Record<DashboardServiceId, () => string> = {
  [DASHBOARD_SERVICE_IDS.API]: () => m['dashboard.plan.serviceLabels.api'](),
  [DASHBOARD_SERVICE_IDS.SENDING]: () => m['dashboard.plan.serviceLabels.sending'](),
  [DASHBOARD_SERVICE_IDS.RECEIVING]: () => m['dashboard.plan.serviceLabels.receiving'](),
  [DASHBOARD_SERVICE_IDS.WEBHOOKS]: () => m['dashboard.plan.serviceLabels.webhooks'](),
  [DASHBOARD_SERVICE_IDS.PAYMENTS]: () => m['dashboard.plan.serviceLabels.payments'](),
  [DASHBOARD_SERVICE_IDS.ASSISTANT]: () => m['dashboard.plan.serviceLabels.assistant'](),
  [DASHBOARD_SERVICE_IDS.IMAGES]: () => m['dashboard.plan.serviceLabels.images'](),
}

export const DASHBOARD_SERVICE_LOOKS: Record<DashboardServiceState, StatusState> = {
  [DASHBOARD_SERVICE_STATES.OK]: DASHBOARD_SERVICE_UP,
  [DASHBOARD_SERVICE_STATES.OFF]: {
    kind: STATUS_KINDS.UNKNOWN,
    label: () => m['dashboard.plan.serviceLooks.off.label'](),
    tone: STATUS_TONES.MUTED,
    pulse: false,
  },
  [DASHBOARD_SERVICE_STATES.DEGRADED]: {
    kind: STATUS_KINDS.DEGRADED,
    label: () => m['dashboard.plan.serviceLooks.degraded.label'](),
    tone: STATUS_TONES.WARN,
    pulse: false,
  },
  [DASHBOARD_SERVICE_STATES.DOWN]: {
    kind: STATUS_KINDS.OUTAGE,
    label: () => m['dashboard.plan.serviceLooks.down.label'](),
    tone: STATUS_TONES.BAD,
    pulse: false,
  },
}

export const DASHBOARD_STATUS_DOWN: StatusState = {
  kind: STATUS_KINDS.OUTAGE,
  label: () => m['dashboard.plan.statusDown.label'](),
  tone: STATUS_TONES.BAD,
  pulse: false,
}

export const DASHBOARD_STATUS_DEGRADED: StatusState = {
  kind: STATUS_KINDS.DEGRADED,
  label: () => m['dashboard.plan.statusDegraded.label'](),
  tone: STATUS_TONES.WARN,
  pulse: false,
}

export const DASHBOARD_STATUS_OFF: StatusState = {
  kind: STATUS_KINDS.UNKNOWN,
  label: () => m['dashboard.plan.statusOff.label'](),
  tone: STATUS_TONES.MUTED,
  pulse: false,
}
