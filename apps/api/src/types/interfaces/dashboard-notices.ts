import type {
  DashboardMemberRow,
  DashboardPlanNews,
  DashboardRow,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type {
  DashboardNoticeKind,
  DashboardNoticeOutcome,
  DashboardNoticeTab,
} from '#api/types/types/dashboard-notices'

export interface DashboardNoticeKinds {
  PLAN_STARTED: 'plan_started'
  WORKSPACE_READY: 'workspace_ready'
  PLAN_CHANGED: 'plan_changed'
  PLAN_RENEWED: 'plan_renewed'
  PLAN_CANCELLED: 'plan_cancelled'
  PLAN_KEPT: 'plan_kept'
  PLAN_PLANNED: 'plan_planned'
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
  EXTRA_REACHED: 'extra_reached'
  INVOICE_PAID: 'invoice_paid'
  PAYMENT_CONFIRM: 'payment_confirm'
  PAYMENT_OPEN: 'payment_open'
  PAYMENT_REFUNDED: 'payment_refunded'
  CARD_EXPIRING: 'card_expiring'
  PLAN_ENDING: 'plan_ending'
  BILL_AHEAD: 'bill_ahead'
}

export interface DashboardNoticeOutcomes {
  WAITING: 'waiting'
  SENT: 'sent'
  PASSED: 'passed'
  GIVEN_UP: 'given_up'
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
  PLANNED: 'planned'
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
  INVOICE: 'invoice'
  PAPER: 'paper'
  FOR: 'for'
  TAX: 'tax'
  TOTAL: 'total'
  CREDIT: 'credit'
  BROUGHT: 'brought'
  MOVED: 'moved'
  CHARGED: 'charged'
  DUE: 'due'
  RETRY: 'retry'
  REFUND: 'refund'
  CARD: 'card'
  RENEWS: 'renews'
  ENDS: 'ends'
  LEFT: 'left'
  WHY: 'why'
}

export interface DashboardNoticeKeys {
  INVOICE_ID: 'invoiceId'
  AT: 'at'
}

export interface DashboardNoticeTabs {
  USAGE: 'usage'
  BILLING: 'billing'
}

export interface DashboardNoticeViews {
  PAYMENTS: 'payments'
}

export interface DashboardNoticeRow extends DashboardRow {
  kind: DashboardNoticeKind
  to: string
  values: Record<string, string>
  dueAt: number | null
  tries: number
  outcome: DashboardNoticeOutcome
}

export interface DashboardNoticeDraft {
  workspaceId: string
  kind: DashboardNoticeKind
  mark: string
  to: (string | null | undefined)[]
  values: Record<string, string>
  team?: DashboardMemberRow[]
}

export interface DashboardNoticeTurn {
  outcome: DashboardNoticeOutcome
  tries: number
  waitMs: number
}

export interface DashboardBillingLetter {
  kind: DashboardNoticeKind
  mark: string
  values: Record<string, string>
  tab?: DashboardNoticeTab
}

export interface DashboardReminderDraft {
  workspaceId: string
  kind: DashboardNoticeKind
  mark: string
  dueAt: number
  values: Record<string, string>
}

export interface DashboardBillingOutcome extends DashboardPlanNews {
  workspace: DashboardWorkspaceRow
}

export interface DashboardUsageCrossing {
  workspace: DashboardWorkspaceRow
  limitId: DashboardLimitId
  limit: number | undefined
  before: number
  after: number
  stops: boolean
  rate: number | null
  ceiling: number | null
  left: number | null
  plan: string
}

export interface DashboardCeilingTold {
  workspace: DashboardWorkspaceRow
  ceiling: number
  plan: string
}

export interface DashboardCeilingCrossing extends DashboardCeilingTold {
  before: number
  after: number
}

export interface DashboardCeilingSet extends DashboardCeilingTold {
  used: number
}
