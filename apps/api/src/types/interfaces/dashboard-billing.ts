import type { DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardBillingProductName } from '#api/types/types/dashboard-billing'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '#api/types/types/dashboard-sets'

export interface DashboardBillingCustomer {
  external_id?: string | null
  externalId?: string | null
}

export interface DashboardBillingPendingUpdate {
  applies_at?: string | null
  appliesAt?: string | null
  product_id?: string | null
  productId?: string | null
}

export interface DashboardBillingSubscription {
  id?: string
  status?: string
  product_id?: string
  productId?: string
  current_period_end?: string | null
  currentPeriodEnd?: string | null
  cancel_at_period_end?: boolean | null
  cancelAtPeriodEnd?: boolean | null
  pending_update?: DashboardBillingPendingUpdate | null
  pendingUpdate?: DashboardBillingPendingUpdate | null
  customer?: DashboardBillingCustomer
  metadata?: Record<string, unknown> | null
}

export interface DashboardBillingOrderKeys {
  ORDER_USER_ID: 'orderUserId'
  ORDER_MEMBER_ID: 'orderMemberId'
  ORDER_NAME: 'orderName'
}

export interface DashboardBillingProduct {
  productId: string
  planId: DashboardPlanId
  interval: DashboardBillingInterval
}

export interface DashboardBillingProductEnv {
  planId: DashboardPlanId
  interval: DashboardBillingInterval
  env: DashboardBillingProductName
}

export interface DashboardBillingLine {
  label: string
  limitId: DashboardLimitId
  unit?: string
  each?: number
}

export interface DashboardBillingWanted extends DashboardBillingProductEnv {
  name: string
  description: string
  priceCents: number
}

export interface DashboardBillingHeld {
  interval: string | null
  priceCents: number | null
  metered: boolean
  visibility: string
  description: string | null
}

export interface DashboardBillingPortalHeld {
  changes: boolean
  several: boolean
  proration: string
  usage: boolean
}

export interface DashboardBillingPortalProblems {
  CLOSED: string
  SEVERAL: string
  PRORATION: string
  USAGE: string
}

export interface DashboardBillingHookHeld {
  url: string
  enabled: boolean
  version: string
  events: string[]
  refused: boolean
}

export interface DashboardBillingHookProblems {
  MISSING: string
  OFF: string
  VERSION: string
  EVENTS: string
  REFUSED: string
}

export interface DashboardBillingDifference {
  what: string
  has: string
  wants: string
}

export interface DashboardBillingEnvelope {
  type?: string
  timestamp?: string
  data?: DashboardBillingSubscription
}

export interface DashboardBillingServers {
  PRODUCTION: 'production'
  SANDBOX: 'sandbox'
}
