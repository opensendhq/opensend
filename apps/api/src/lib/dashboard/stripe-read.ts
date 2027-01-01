import {
  DASHBOARD_BILLING_EXTRA_LABEL,
  DASHBOARD_BILLING_LABEL_JOIN,
  dashboardPlanOffer,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import {
  STRIPE_EXTRA_NAME,
  STRIPE_KEY_JOIN,
  STRIPE_METADATA,
  STRIPE_MISSING_CODE,
  STRIPE_MS_PER_SECOND,
  STRIPE_PLAN_MARK,
  STRIPE_PLAN_PREFIX,
  STRIPE_RETRIES,
  STRIPE_TIMEOUT_MS,
  STRIPE_USAGE_TYPES,
} from '#api/constants/stripe'
import type { StripeItems, StripePlanChoice } from '#api/types/interfaces/stripe'
import type {
  StripeClient,
  StripeCustomer,
  StripeInvoice,
  StripeInvoiceLine,
  StripeSubscription,
  StripeSubscriptionItem,
} from '#api/types/types/stripe'

export const stripeClientOf = async (secretKey: string): Promise<StripeClient> => {
  const { Stripe } = await import('stripe')
  return new Stripe(secretKey, {
    httpClient: Stripe.createFetchHttpClient(),
    timeout: STRIPE_TIMEOUT_MS,
    maxNetworkRetries: STRIPE_RETRIES,
    telemetry: false,
  })
}

export const stripeFactOf = (cause: unknown, name: string): unknown =>
  typeof cause === 'object' && cause !== null ? Reflect.get(cause, name) : undefined

export const isMissing = (cause: unknown): boolean =>
  stripeFactOf(cause, 'code') === STRIPE_MISSING_CODE

export const customerHeld = async (
  client: StripeClient,
  customer: string,
): Promise<StripeCustomer | null> => {
  try {
    const held = await client.customers.retrieve(customer)
    return held.deleted ? null : held
  } catch (cause) {
    if (isMissing(cause)) return null
    throw cause
  }
}

export const stripeIdOf = (value: unknown): string => {
  if (typeof value === 'string') return value
  const id: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, 'id') : ''
  return typeof id === 'string' ? id : ''
}

export const stripeTime = (seconds: number): number => seconds * STRIPE_MS_PER_SECOND

export const stripeChoiceOf = (
  planId: string | undefined,
  interval: string | undefined,
): StripePlanChoice | null => {
  const offer = dashboardPlanOffer(planId ?? '')
  const known = valuesOf(DASHBOARD_BILLING_INTERVALS).find((entry) => entry === interval)
  return offer && offer.priceCents > 0 && known ? { planId: offer.id, interval: known } : null
}

const itemsOfUse = (subscription: StripeSubscription, use: string): StripeSubscriptionItem[] =>
  subscription.items.data.filter(({ price }) => price.recurring?.usage_type === use)

const extrasOf = (subscription: StripeSubscription): StripeSubscriptionItem[] =>
  itemsOfUse(subscription, STRIPE_USAGE_TYPES.METERED).filter(
    ({ price }) => stripeIdOf(price.product) === STRIPE_EXTRA_NAME,
  )

export const stripeItemsOf = (subscription: StripeSubscription): StripeItems | null => {
  const extras = extrasOf(subscription)
  for (const plan of itemsOfUse(subscription, STRIPE_USAGE_TYPES.LICENSED)) {
    const choice = stripeChoiceOf(
      plan.price.metadata[STRIPE_METADATA.PLAN_ID],
      plan.price.recurring?.interval,
    )
    if (!choice) continue
    const fitting = extras.find(
      ({ price }) => price.metadata[STRIPE_METADATA.PLAN_ID] === choice.planId,
    )
    const extra = fitting ?? extras[0] ?? null
    return { plan, choice, extra, surplus: extras.filter((item) => item !== extra) }
  }
  return null
}

export const stripeCancelsAt = (
  { cancel_at, cancel_at_period_end }: StripeSubscription,
  plan: StripeSubscriptionItem,
): number | null => {
  if (cancel_at) return stripeTime(cancel_at)
  return cancel_at_period_end ? stripeTime(plan.current_period_end) : null
}

export const stripeInvoiceTotal = ({
  total,
  pre_payment_credit_notes_amount: takenOff,
}: StripeInvoice): number => total - takenOff

const labelOf = (line: StripeInvoiceLine): string[] => {
  const product = line.pricing?.price_details?.product ?? ''
  if (product === STRIPE_EXTRA_NAME) return line.amount > 0 ? [DASHBOARD_BILLING_EXTRA_LABEL] : []
  const [prefix, ...rest] = product.split(STRIPE_KEY_JOIN)
  const plan = prefix === STRIPE_PLAN_PREFIX ? dashboardPlanOffer(rest.join(STRIPE_KEY_JOIN)) : null
  return plan ? [plan.name] : []
}

export const isPlanLine = ({ pricing }: StripeInvoiceLine): boolean =>
  pricing?.price_details?.product.startsWith(STRIPE_PLAN_MARK) ?? false

export const billsPlan = ({ lines }: StripeInvoice): boolean =>
  lines.data.some((line) => line.amount > 0 && isPlanLine(line))

export const billsMore = ({ lines }: StripeInvoice): boolean =>
  lines.data.some((line) => line.amount > 0 && !isPlanLine(line))

export const isPlanOff = (invoice: StripeInvoice): boolean =>
  invoice.pre_payment_credit_notes_amount > 0 && billsPlan(invoice) && billsMore(invoice)

export const stripeInvoiceLabel = (invoice: StripeInvoice): string => {
  const { data } = invoice.lines
  const lines = isPlanOff(invoice) ? data.filter((line) => !isPlanLine(line)) : data
  const charged = lines.filter(({ amount }) => amount > 0)
  const named = charged.length > 0 ? charged : lines
  return [...new Set(named.flatMap(labelOf))].join(DASHBOARD_BILLING_LABEL_JOIN)
}
