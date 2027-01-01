import type { DashboardBillingChange, DashboardPlanMove } from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
  DashboardPlanStart,
} from '#api/types/types/dashboard-sets'
import type {
  StripeClient,
  StripeInvoice,
  StripePaymentIntent,
  StripePhaseDiscount,
  StripeRehearsalPlay,
  StripeSchedule,
  StripeSubscription,
  StripeSubscriptionItem,
  StripeTaxMode,
} from '#api/types/types/stripe'

export interface StripeTaxModes {
  NONE: ''
  AUTOMATIC: 'automatic'
  MANAGED: 'managed'
}

export interface StripeUsageTypes {
  LICENSED: 'licensed'
  METERED: 'metered'
}

export interface StripeSubscriptionStatuses {
  ACTIVE: 'active'
  TRIALING: 'trialing'
  PAST_DUE: 'past_due'
  UNPAID: 'unpaid'
  CANCELED: 'canceled'
  INCOMPLETE: 'incomplete'
  INCOMPLETE_EXPIRED: 'incomplete_expired'
}

export interface StripeInvoiceStatuses {
  DRAFT: 'draft'
  OPEN: 'open'
  PAID: 'paid'
  UNCOLLECTIBLE: 'uncollectible'
  VOID: 'void'
}

export interface StripeEvents {
  CHECKOUT_SESSION_COMPLETED: 'checkout.session.completed'
  CUSTOMER_SUBSCRIPTION_CREATED: 'customer.subscription.created'
  CUSTOMER_SUBSCRIPTION_UPDATED: 'customer.subscription.updated'
  CUSTOMER_SUBSCRIPTION_DELETED: 'customer.subscription.deleted'
  CUSTOMER_UPDATED: 'customer.updated'
  INVOICE_CREATED: 'invoice.created'
  INVOICE_FINALIZATION_FAILED: 'invoice.finalization_failed'
  INVOICE_PAID: 'invoice.paid'
  INVOICE_PAYMENT_FAILED: 'invoice.payment_failed'
  INVOICE_PAYMENT_ACTION_REQUIRED: 'invoice.payment_action_required'
  INVOICE_VOIDED: 'invoice.voided'
  INVOICE_MARKED_UNCOLLECTIBLE: 'invoice.marked_uncollectible'
  CHARGE_REFUNDED: 'charge.refunded'
  SUBSCRIPTION_SCHEDULE_UPDATED: 'subscription_schedule.updated'
  SUBSCRIPTION_SCHEDULE_RELEASED: 'subscription_schedule.released'
  SUBSCRIPTION_SCHEDULE_CANCELED: 'subscription_schedule.canceled'
}

export interface StripeMetadataKeys {
  WORKSPACE_ID: 'workspaceId'
  PLAN_ID: 'planId'
  INTERVAL: 'interval'
  OWED: 'owed'
  USE: 'use'
}

export interface StripeSettings {
  secretKey: string
  webhookSecret: string
  tax: StripeTaxMode
}

export interface StripeToldDetails {
  subscription?: unknown
}

export interface StripeToldParent {
  subscription_details?: StripeToldDetails | null
}

export interface StripeToldObject {
  id?: unknown
  object?: unknown
  customer?: unknown
  subscription?: unknown
  released_subscription?: unknown
  parent?: StripeToldParent | null
  last_finalization_error?: StripeToldError | null
  metadata?: Record<string, string> | null
  invoice_settings?: StripeToldPayment | null
  default_payment_method?: unknown
  payment_intent?: unknown
  currency?: unknown
  total?: unknown
  amount_refunded?: unknown
}

export interface StripeToldPayment {
  default_payment_method?: unknown
}

export interface StripeToldBefore {
  invoice_settings?: StripeToldPayment | null
  default_payment_method?: unknown
  amount_refunded?: unknown
}

export interface StripeRefundTold {
  chargeId: string
  customerId: string
  paymentIntentId: string
  currency: string
  beforeCents: number | null
  refundedCents: number
}

export interface StripeInvoicePaid {
  invoiceId: string
  intent: StripePaymentIntent | null
}

export interface StripeToldError {
  code?: unknown
}

export interface StripeToldData {
  object?: StripeToldObject | null
  previous_attributes?: StripeToldBefore | null
}

export interface StripeToldEvent {
  type?: unknown
  data?: StripeToldData | null
}

export interface StripeFacts {
  type: unknown
  status: unknown
  code: unknown
  param: unknown
  request: unknown
}

export interface StripeCatalog {
  prices: Record<string, string>
  portal: string | null
}

export interface StripeCatalogHeld {
  readAt: number
  catalog: StripeCatalog
}

export interface StripePlanChoice {
  planId: DashboardPlanId
  interval: DashboardBillingInterval
}

export interface StripePlanPrices {
  plan: string
  extra: string | null
}

export interface StripeHeld {
  subscription: StripeSubscription
  open: StripeInvoice[]
  older: StripeInvoice[]
  paying: string[]
  confirming: string[]
}

export interface StripeItems {
  plan: StripeSubscriptionItem
  choice: StripePlanChoice
  extra: StripeSubscriptionItem | null
  surplus: StripeSubscriptionItem[]
}

export interface StripePlanned {
  subscription: StripeSubscription
  items: StripeItems
  schedule: StripeSchedule | null
}

export interface StripeKept {
  held: StripeHeld
  doubles: StripeSubscription[]
  left: StripeHeld | null
}

export interface StripeDiscounted {
  discounts?: StripePhaseDiscount[]
}

export interface StripeMove {
  subscription: StripeSubscription
  items: StripeItems
  to: StripePlanChoice
  later: StripePlanChoice | null
  cancels: boolean
  unpaid: boolean
  starts: DashboardPlanStart
}

export interface StripeDifference {
  what: string
  has: string
  wants: string
}

export interface StripeHookSecret {
  isHeld: boolean
  keep: (secret: string) => boolean
}

export interface StripeAccountLook {
  primary_color: string
  secondary_color: string
}

export interface StripeSyncAsked {
  apply: boolean
  reprice: boolean
  connects: boolean
  hook: string
  tax: string
  hookSecret?: StripeHookSecret
}

export interface StripeSync extends StripeSyncAsked {
  client: StripeClient
  say: (line: string) => void
}

export interface StripeSyncStep {
  what: string
  wanted: object
  has: object | undefined
  make: () => Promise<unknown>
  change?: () => Promise<unknown>
}

export interface StripeRehearsal {
  client: StripeClient
  secretKey: string
  meterId: string
  pollMs: number
  settleMs: number
  asks: (act: string, url: string) => void
}

export interface StripeRehearsalUse {
  id?: string
  at?: number
}

export interface StripeRehearsalAct {
  name: string
  choice: StripePlanChoice
  fresh?: boolean
  sold?: boolean
  play: StripeRehearsalPlay
}

export interface StripeRehearsalFinding {
  act: string
  about: string
  wanted: string | null
  seen: string
  right: boolean
}

export interface StripeBought {
  customerId: string
  subscriptionId: string
}

export interface StripeStage {
  client: StripeClient
  customerId: string
  startsAt: number
  buys: () => Promise<string>
  to: (at: number) => Promise<void>
  holds: (about: string, wanted: unknown, seen: unknown) => void
  costs: (about: string, wanted: number, seen: number) => void
  tells: () => Promise<DashboardBillingChange>
  held: () => Promise<StripeSubscription>
  uses: (count: number, use?: StripeRehearsalUse) => Promise<number>
  previews: (to: StripePlanChoice) => Promise<DashboardPlanMove>
  moves: (to: StripePlanChoice, shownCents?: number) => Promise<DashboardPlanMove>
  newest: () => Promise<StripeInvoice>
  extras: (invoice: StripeInvoice) => number
  card: (card: string) => Promise<string>
  forgets: () => Promise<boolean>
  discounted: (percentOff: number) => Promise<string>
}
