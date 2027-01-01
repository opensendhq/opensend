import type {
  StripeEvents,
  StripeInvoiceStatuses,
  StripeMetadataKeys,
  StripeSubscriptionStatuses,
  StripeTaxModes,
  StripeUsageTypes,
} from '#api/types/interfaces/stripe'
import type {
  StripeCancelParams,
  StripeEndParams,
  StripeLookParams,
  StripePaymentMethod,
} from '#api/types/types/stripe'

export const STRIPE_TIMEOUT_MS: number = 15_000

export const STRIPE_RETRIES: number = 2

export const STRIPE_CATALOG_MS: number = 600_000

export const STRIPE_LIST_MAX: number = 100

export const STRIPE_READ_TRIES: number = 3

export const STRIPE_CURRENCY: string = 'usd'

export const STRIPE_TAX_MODES: StripeTaxModes = {
  NONE: '',
  AUTOMATIC: 'automatic',
  MANAGED: 'managed',
}

export const STRIPE_USAGE_TYPES: StripeUsageTypes = {
  LICENSED: 'licensed',
  METERED: 'metered',
}

export const STRIPE_SUBSCRIPTION_STATUSES: StripeSubscriptionStatuses = {
  ACTIVE: 'active',
  TRIALING: 'trialing',
  PAST_DUE: 'past_due',
  UNPAID: 'unpaid',
  CANCELED: 'canceled',
  INCOMPLETE: 'incomplete',
  INCOMPLETE_EXPIRED: 'incomplete_expired',
}

export const STRIPE_LIVE_STATUSES: readonly string[] = [
  STRIPE_SUBSCRIPTION_STATUSES.ACTIVE,
  STRIPE_SUBSCRIPTION_STATUSES.TRIALING,
]

export const STRIPE_LATE_STATUSES: readonly string[] = [
  STRIPE_SUBSCRIPTION_STATUSES.PAST_DUE,
  STRIPE_SUBSCRIPTION_STATUSES.UNPAID,
]

export const STRIPE_PENDING_STATUSES: readonly string[] = [
  STRIPE_SUBSCRIPTION_STATUSES.INCOMPLETE,
  STRIPE_SUBSCRIPTION_STATUSES.INCOMPLETE_EXPIRED,
]

export const STRIPE_INVOICE_STATUSES: StripeInvoiceStatuses = {
  DRAFT: 'draft',
  OPEN: 'open',
  PAID: 'paid',
  UNCOLLECTIBLE: 'uncollectible',
  VOID: 'void',
}

export const STRIPE_WAITING_INVOICES: readonly string[] = [
  STRIPE_INVOICE_STATUSES.DRAFT,
  STRIPE_INVOICE_STATUSES.OPEN,
]

export const STRIPE_SHOWN_INVOICES: readonly string[] = [
  STRIPE_INVOICE_STATUSES.OPEN,
  STRIPE_INVOICE_STATUSES.PAID,
  STRIPE_INVOICE_STATUSES.UNCOLLECTIBLE,
]

export const STRIPE_REFUNDED: string = 'refunded'

export const STRIPE_PARTLY_REFUNDED: string = 'partially_refunded'

export const STRIPE_FIRST_REASON: string = 'subscription_create'

export const STRIPE_RENEWAL_REASON: string = 'subscription_cycle'

export const STRIPE_SUBSCRIPTION_OBJECT: string = 'subscription'

export const STRIPE_EVENTS: StripeEvents = {
  CHECKOUT_SESSION_COMPLETED: 'checkout.session.completed',
  CUSTOMER_SUBSCRIPTION_CREATED: 'customer.subscription.created',
  CUSTOMER_SUBSCRIPTION_UPDATED: 'customer.subscription.updated',
  CUSTOMER_SUBSCRIPTION_DELETED: 'customer.subscription.deleted',
  CUSTOMER_UPDATED: 'customer.updated',
  INVOICE_CREATED: 'invoice.created',
  INVOICE_FINALIZATION_FAILED: 'invoice.finalization_failed',
  INVOICE_PAID: 'invoice.paid',
  INVOICE_PAYMENT_FAILED: 'invoice.payment_failed',
  INVOICE_PAYMENT_ACTION_REQUIRED: 'invoice.payment_action_required',
  INVOICE_VOIDED: 'invoice.voided',
  INVOICE_MARKED_UNCOLLECTIBLE: 'invoice.marked_uncollectible',
  CHARGE_REFUNDED: 'charge.refunded',
  SUBSCRIPTION_SCHEDULE_UPDATED: 'subscription_schedule.updated',
  SUBSCRIPTION_SCHEDULE_RELEASED: 'subscription_schedule.released',
  SUBSCRIPTION_SCHEDULE_CANCELED: 'subscription_schedule.canceled',
}

export const STRIPE_METADATA: StripeMetadataKeys = {
  WORKSPACE_ID: 'workspaceId',
  PLAN_ID: 'planId',
  INTERVAL: 'interval',
  OWED: 'owed',
  USE: 'use',
}

export const STRIPE_YES: string = 'yes'

export const STRIPE_PORTAL_USE: string = 'billing'

export const STRIPE_PLAN_PREFIX: string = 'plan'

export const STRIPE_EXTRA_NAME: string = 'extra_emails'

export const STRIPE_KEY_JOIN: string = '_'

export const STRIPE_PLAN_MARK: string = `${STRIPE_PLAN_PREFIX}${STRIPE_KEY_JOIN}`

export const STRIPE_TAX_ON_TOP: string = 'exclusive'

export const STRIPE_METER_CUSTOMER: string = 'stripe_customer_id'

export const STRIPE_METER_VALUE: string = 'value'

export const STRIPE_SIGNATURE_HEADER: string = 'stripe-signature'

export const STRIPE_SIGNATURE_TIME: string = 't'

export const STRIPE_SIGNATURE_VERSION: string = 'v1'

export const STRIPE_SIGNATURE_TOLERANCE_S: number = 300

export const STRIPE_MS_PER_SECOND: number = 1000

export const STRIPE_CARD_ERROR: string = 'StripeCardError'

export const STRIPE_MISSING_CODE: string = 'resource_missing'

export const STRIPE_TOLD_ALREADY: RegExp = /already exists with identifier/i

export const STRIPE_WRONG_STATUS: number = 400

export const STRIPE_REFUSED_STATUS: number = 402

export const STRIPE_BUSY_STATUS: number = 409

export const STRIPE_ASK_AGAIN_STATUSES: number[] = [401, 429]

export const STRIPE_FAILED_FROM: number = 500

export const STRIPE_IDEMPOTENCY_JOIN: string = ':'

export const STRIPE_REPLAYED_HEADER: string = 'idempotent-replayed'

export const STRIPE_EXTRA_STEP: string = 'extra'

export const STRIPE_MOVE_STEP: string = 'move'

export const STRIPE_MOVE_PRESS_S: number = 60

export const STRIPE_CREDIT_STEP: string = 'credit'

export const STRIPE_PAYMENT_METHODS: StripePaymentMethod[] = ['card', 'link']

export const STRIPE_PUBLIC_ADDRESS: string = 'https://'

export const STRIPE_LOOK: StripeLookParams = { border_style: 'rounded', font_family: 'inter' }

export const STRIPE_YOUNG_S: number = 4 * 86_400

export const STRIPE_GIVEN_UP_S: number = 7 * 86_400

export const STRIPE_CANCEL_TAKEN: StripeCancelParams = { cancel_at: '' }

export const STRIPE_CANCEL_PLANNED: StripeCancelParams = { cancel_at: 'max_period_end' }

export const STRIPE_LATEST_INVOICE: string = 'latest_invoice'

export const STRIPE_SUBSCRIPTION_EXPAND: string[] = ['schedule', STRIPE_LATEST_INVOICE]

export const STRIPE_PAYMENTS_EXPAND: string[] = ['data.payment.payment_intent']

export const STRIPE_PAYMENT_GOES: string = 'processing'

export const STRIPE_PAYMENT_ASKS: string = 'requires_action'

export const STRIPE_PAYMENT_DONE: string = 'succeeded'

export const STRIPE_FRESH_S: number = 3 * 86_400

export const STRIPE_CROSSED_S: number = 60

export const STRIPE_UNPAID_NOTE: string = 'Ended because it was not paid.'

export const STRIPE_UNPAID_END: StripeEndParams = {
  invoice_now: true,
  cancellation_details: { comment: STRIPE_UNPAID_NOTE },
  expand: STRIPE_SUBSCRIPTION_EXPAND,
}

export const STRIPE_REFUNDS_LOST: string[] = ['failed', 'canceled']

export const STRIPE_CARD_EXPAND: string[] = [
  'default_payment_method',
  'customer.invoice_settings.default_payment_method',
]

export const STRIPE_CARD_BRANDS: Record<string, string> = {
  amex: 'American Express',
  cartes_bancaires: 'Cartes Bancaires',
  diners: 'Diners Club',
  discover: 'Discover',
  eftpos_au: 'eftpos',
  jcb: 'JCB',
  mastercard: 'Mastercard',
  unionpay: 'UnionPay',
  visa: 'Visa',
}

export const STRIPE_CARD_UNNAMED: string = 'Card'

export const STRIPE_CARD_GONE: string = 'gone'

export const stripePlanProduct = (planId: string): string =>
  [STRIPE_PLAN_PREFIX, planId].join(STRIPE_KEY_JOIN)

export const stripePlanKey = (planId: string, interval: string): string =>
  [STRIPE_PLAN_PREFIX, planId, interval].join(STRIPE_KEY_JOIN)

export const stripeExtraKey = (planId: string): string =>
  [STRIPE_EXTRA_NAME, planId].join(STRIPE_KEY_JOIN)
