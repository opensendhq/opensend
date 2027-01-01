import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  STRIPE_CARD_BRANDS,
  STRIPE_CARD_EXPAND,
  STRIPE_CARD_UNNAMED,
  STRIPE_EVENTS,
  STRIPE_EXTRA_NAME,
  STRIPE_INVOICE_STATUSES,
  STRIPE_LIST_MAX,
  STRIPE_METADATA,
  STRIPE_PAYMENT_ASKS,
  STRIPE_PAYMENT_DONE,
  STRIPE_PAYMENT_GOES,
  STRIPE_PAYMENTS_EXPAND,
} from '#api/constants/stripe'
import { isTurnedDown, stripeFactsOf } from '#api/lib/dashboard/stripe-client'
import {
  billsPlan,
  customerHeld,
  isMissing,
  stripeIdOf,
  stripeInvoiceLabel,
  stripeInvoiceTotal,
  stripeTime,
} from '#api/lib/dashboard/stripe-read'
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingAmount,
  DashboardBillingBalance,
  DashboardBillingCard,
  DashboardBillingCardChange,
  DashboardBillingInvoice,
  DashboardBillingRefund,
} from '#api/types/interfaces/dashboard'
import type { StripeRefundTold, StripeToldEvent } from '#api/types/interfaces/stripe'
import type {
  StripeCard,
  StripeClient,
  StripeInvoice,
  StripePaymentIntent,
} from '#api/types/types/stripe'

const log = createLog(DASHBOARD_LOG_SCOPE)

const intentsOf = async (
  client: StripeClient,
  invoice: string,
): Promise<StripePaymentIntent[]> => {
  try {
    const { data } = await client.invoicePayments.list({
      invoice,
      limit: STRIPE_LIST_MAX,
      expand: STRIPE_PAYMENTS_EXPAND,
    })
    return data.flatMap(({ payment: { payment_intent: made } }) =>
      made !== undefined && made !== null && typeof made === 'object' ? [made] : [],
    )
  } catch (cause) {
    if (!isTurnedDown(cause)) throw cause
    log.error('billing_payment_unread', { invoiceId: invoice, ...stripeFactsOf(cause) })
    return []
  }
}

export const paymentStateOf = async (client: StripeClient, invoice: string): Promise<string> => {
  const states = new Set((await intentsOf(client, invoice)).map(({ status }) => status))
  if (states.has(STRIPE_PAYMENT_GOES)) return STRIPE_PAYMENT_GOES
  return states.has(STRIPE_PAYMENT_ASKS) ? STRIPE_PAYMENT_ASKS : ''
}

const numberOf = (value: unknown): number => (typeof value === 'number' ? value : 0)

const taxOf = ({ total_taxes: taxes }: StripeInvoice): number =>
  (taxes ?? []).reduce((sum, { amount }) => sum + amount, 0)

const balanceMoves = ({
  starting_balance: from,
  ending_balance: to,
}: StripeInvoice): DashboardBillingBalance => {
  const before = numberOf(from)
  const after = typeof to === 'number' ? to : before
  const owed = Math.max(0, after) - Math.max(0, before)
  return {
    creditCents: Math.max(0, Math.min(0, after) - Math.min(0, before)),
    broughtCents: Math.max(0, -owed),
    movedCents: Math.max(0, owed),
  }
}

const hasExtras = ({ lines }: StripeInvoice): boolean =>
  lines.data.some(
    ({ amount, pricing }) => amount > 0 && pricing?.price_details?.product === STRIPE_EXTRA_NAME,
  )

const chargedOf = (
  invoice: StripeInvoice,
  intents: StripePaymentIntent[],
): DashboardBillingAmount | null => {
  const { currency } = invoice
  const paid = numberOf(invoice.amount_paid)
  const shown = intents.find(({ status }) => status === STRIPE_PAYMENT_DONE)?.presentment_details
  if (shown && shown.presentment_currency !== currency) {
    return { cents: shown.presentment_amount, currency: shown.presentment_currency }
  }
  return paid > 0 && paid !== stripeInvoiceTotal(invoice) ? { cents: paid, currency } : null
}

const invoiceRead = (
  invoice: StripeInvoice,
  intents: StripePaymentIntent[],
): DashboardBillingInvoice => {
  const paid = invoice.status === STRIPE_INVOICE_STATUSES.PAID
  const tries = billsPlan(invoice) ? invoice.next_payment_attempt : null
  return {
    id: invoice.id,
    number: invoice.number ?? '',
    product: stripeInvoiceLabel(invoice),
    currency: invoice.currency,
    totalCents: stripeInvoiceTotal(invoice),
    taxCents: taxOf(invoice),
    ...balanceMoves(invoice),
    dueCents: numberOf(invoice.amount_remaining),
    charged: paid ? chargedOf(invoice, intents) : null,
    extras: hasExtras(invoice),
    paid,
    open: invoice.status === STRIPE_INVOICE_STATUSES.OPEN,
    going: intents.some(({ status }) => status === STRIPE_PAYMENT_GOES),
    nextTryAt: typeof tries === 'number' ? stripeTime(tries) : null,
    link: invoice.hosted_invoice_url || null,
  }
}

export const invoiceOfId = async (
  client: StripeClient,
  id: string,
): Promise<DashboardBillingInvoice | null> => {
  try {
    const [invoice, intents] = await Promise.all([
      client.invoices.retrieve(id),
      intentsOf(client, id),
    ])
    return invoiceRead(invoice, intents)
  } catch (cause) {
    if (isMissing(cause)) return null
    throw cause
  }
}

export const invoiceAhead = async (
  client: StripeClient,
  subscription: string,
): Promise<DashboardBillingInvoice | null> => {
  try {
    return invoiceRead(await client.invoices.createPreview({ subscription }), [])
  } catch (cause) {
    if (!isTurnedDown(cause)) throw cause
    log.warn('billing_next_invoice_unread', { subscriptionId: subscription, ...stripeFactsOf(cause) })
    return null
  }
}

const cardRead = ({ card }: StripeCard): DashboardBillingCard | null => {
  if (!card) return null
  const { brand, display_brand: shown, last4, exp_month: month, exp_year: year } = card
  return {
    brand: STRIPE_CARD_BRANDS[shown ?? ''] ?? STRIPE_CARD_BRANDS[brand] ?? STRIPE_CARD_UNNAMED,
    last4,
    expiresAt: Date.UTC(year, month, 1),
  }
}

const isHeld = <Thing extends object>(value: Thing | string | null | undefined): value is Thing =>
  typeof value === 'object' && value !== null

export const cardOfSubscription = async (
  client: StripeClient,
  id: string,
): Promise<DashboardBillingCard | null> => {
  try {
    const { customer, default_payment_method: own } = await client.subscriptions.retrieve(id, {
      expand: STRIPE_CARD_EXPAND,
    })
    if (isHeld(own)) return cardRead(own)
    if (!isHeld(customer) || customer.deleted) return null
    const { default_payment_method: usual } = customer.invoice_settings
    return isHeld(usual) ? cardRead(usual) : null
  } catch (cause) {
    if (isMissing(cause)) return null
    throw cause
  }
}

export const cardToldOf = (event: StripeToldEvent): DashboardBillingCardChange | null => {
  const { object: told, previous_attributes: before } = event.data ?? {}
  const workspaceId = told?.metadata?.[STRIPE_METADATA.WORKSPACE_ID] ?? ''
  const { CUSTOMER_UPDATED, CUSTOMER_SUBSCRIPTION_UPDATED } = STRIPE_EVENTS
  const holders =
    event.type === CUSTOMER_UPDATED
      ? [told?.invoice_settings, before?.invoice_settings]
      : event.type === CUSTOMER_SUBSCRIPTION_UPDATED
        ? [told, before]
        : []
  const [now, then] = holders
  const id = stripeIdOf(now?.default_payment_method)
  const isNew = then !== undefined && then !== null && 'default_payment_method' in then
  return workspaceId && id && isNew ? { id, workspaceId } : null
}

export const refundToldOf = ({ type, data }: StripeToldEvent): StripeRefundTold | null => {
  const charge = data?.object
  const chargeId = stripeIdOf(charge?.id)
  const customerId = stripeIdOf(charge?.customer)
  if (type !== STRIPE_EVENTS.CHARGE_REFUNDED || !chargeId || !customerId) return null
  const refundedCents = numberOf(charge?.amount_refunded)
  const cents = refundedCents - numberOf(data?.previous_attributes?.amount_refunded)
  const currency = typeof charge?.currency === 'string' ? charge.currency : ''
  if (cents <= 0 || !currency) return null
  return {
    chargeId,
    customerId,
    paymentIntentId: stripeIdOf(charge?.payment_intent),
    currency,
    cents,
    refundedCents,
  }
}

const invoicePaidBy = async (client: StripeClient, intent: string): Promise<string> => {
  if (!intent) return ''
  try {
    const { data } = await client.invoicePayments.list({
      payment: { type: 'payment_intent', payment_intent: intent },
      limit: 1,
    })
    return stripeIdOf(data[0]?.invoice)
  } catch (cause) {
    if (!isTurnedDown(cause)) throw cause
    log.warn('billing_refund_unmatched', { paymentIntentId: intent, ...stripeFactsOf(cause) })
    return ''
  }
}

export const refundOf = async (
  client: StripeClient,
  { chargeId, customerId, paymentIntentId, currency, cents, refundedCents }: StripeRefundTold,
): Promise<DashboardBillingRefund | null> => {
  const [customer, invoiceId] = await Promise.all([
    customerHeld(client, customerId),
    invoicePaidBy(client, paymentIntentId),
  ])
  const workspaceId = customer?.metadata[STRIPE_METADATA.WORKSPACE_ID] ?? ''
  if (!workspaceId) return null
  return { id: `${chargeId}:${refundedCents}`, workspaceId, invoiceId, cents, currency }
}
