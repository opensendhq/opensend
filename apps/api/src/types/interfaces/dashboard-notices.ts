import type {
  DashboardMemberRow,
  DashboardPlanRow,
  DashboardRow,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type {
  DashboardBillingEvent,
  DashboardNoticeKind,
} from '#api/types/types/dashboard-notices'

export interface DashboardNoticeKinds {
  PLAN_STARTED: 'plan_started'
  WORKSPACE_READY: 'workspace_ready'
  PLAN_CHANGED: 'plan_changed'
  PLAN_RENEWED: 'plan_renewed'
  PLAN_CANCELLED: 'plan_cancelled'
  PLAN_KEPT: 'plan_kept'
  PAYMENT_FAILED: 'payment_failed'
  PAYMENT_RECOVERED: 'payment_recovered'
  PLAN_ENDED: 'plan_ended'
  ACCESS_ENDED: 'access_ended'
  USAGE_NEAR: 'usage_near'
  USAGE_REACHED: 'usage_reached'
  CONTACTS_NEAR: 'contacts_near'
  CONTACTS_REACHED: 'contacts_reached'
  DOMAINS_REACHED: 'domains_reached'
  SEATS_REACHED: 'seats_reached'
  INVITATION_WITHDRAWN: 'invitation_withdrawn'
  RENEWAL_AHEAD: 'renewal_ahead'
  EXTRA_UNPAID: 'extra_unpaid'
  EXTRA_PAID: 'extra_paid'
}

export interface DashboardMemberNoticeSwitches {
  USAGE: 'usage'
  BILLING: 'billing'
}

export interface DashboardNoticeObjects {
  MEMBER_NOTICES: 'member_notices'
}

export interface DashboardNoticeNear {
  kind: DashboardNoticeKind
  next: (limit: string) => string
}

export interface DashboardNoticeLimit {
  what: string
  near: DashboardNoticeNear | null
  reached: DashboardNoticeKind
  next: string
}

export interface DashboardLimitCrossing {
  workspaceId: string
  limitId: DashboardLimitId
  before: number
  after: number
}

export interface DashboardBillingEvents {
  STARTED: 'started'
  CHANGED: 'changed'
  RENEWED: 'renewed'
  CANCELLED: 'cancelled'
  KEPT: 'kept'
  FAILED: 'failed'
  RECOVERED: 'recovered'
  ENDED: 'ended'
  OWED: 'owed'
  SETTLED: 'settled'
}

export interface DashboardNoticeSlots {
  WORKSPACE: 'workspace'
  PLAN: 'plan'
  PERIOD: 'period'
  DATE: 'date'
  STATE: 'state'
  TEAM: 'team'
  OWNER: 'owner'
  WHAT: 'what'
  USED: 'used'
  LIMIT: 'limit'
  NEXT: 'next'
  LINK: 'link'
  AMOUNT: 'amount'
  BY: 'by'
  LETTERS: 'letters'
}

export interface DashboardNoticeTabs {
  USAGE: 'usage'
  BILLING: 'billing'
}

export interface DashboardNoticeRow extends DashboardRow {
  kind: DashboardNoticeKind
  to: string
  values: Record<string, string>
  dueAt: number | null
  tries: number
}

export interface DashboardNoticeDraft {
  workspaceId: string
  kind: DashboardNoticeKind
  mark: string
  to: (string | null | undefined)[]
  values: Record<string, string>
}

export interface DashboardBillingOutcome {
  workspace: DashboardWorkspaceRow
  plan: DashboardPlanRow
  event: DashboardBillingEvent | null
  about: string
  falls: string
  removed: DashboardMemberRow[]
}

export interface DashboardUsageCrossing {
  workspace: DashboardWorkspaceRow
  limitId: DashboardLimitId
  limit: number | undefined
  before: number
  after: number
  stops: boolean
  rate: number | null
  plan: string
}
