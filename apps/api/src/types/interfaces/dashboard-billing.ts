import type { DashboardBillingProductName } from '#api/types/types/dashboard-billing'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '#api/types/types/dashboard-sets'

export interface DashboardBillingCustomer {
  external_id?: string | null
  externalId?: string | null
}

export interface DashboardBillingSubscription {
  status?: string
  product_id?: string
  productId?: string
  current_period_end?: string | null
  currentPeriodEnd?: string | null
  cancel_at_period_end?: boolean | null
  cancelAtPeriodEnd?: boolean | null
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

export interface DashboardBillingWanted extends DashboardBillingProductEnv {
  name: string
  priceCents: number
  unitAmount: string | null
}

export interface DashboardBillingHeld {
  interval: string | null
  priceCents: number | null
  unitAmount: string | null
}

export interface DashboardBillingDifference {
  what: string
  has: string
  wants: string
}

export interface DashboardBillingEnvelope {
  type?: string
  data?: DashboardBillingSubscription
}

export interface DashboardBillingServers {
  PRODUCTION: 'production'
  SANDBOX: 'sandbox'
}
