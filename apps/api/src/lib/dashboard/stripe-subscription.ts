import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_BILLING_ORDER_KEYS } from '#api/constants/dashboard-plans'
import {
  STRIPE_EVENTS,
  STRIPE_FIRST_REASON,
  STRIPE_GIVEN_UP_S,
  STRIPE_INVOICE_STATUSES,
  STRIPE_LATE_STATUSES,
  STRIPE_LIST_MAX,
  STRIPE_LIVE_STATUSES,
  STRIPE_METADATA,
  STRIPE_MS_PER_SECOND,
  STRIPE_PAYMENT_GOES,
  STRIPE_PAYMENTS_EXPAND,
  STRIPE_PENDING_STATUSES,
  STRIPE_PLAN_MARK,
  STRIPE_RENEWAL_REASON,
  STRIPE_SHOWN_INVOICES,
  STRIPE_SUBSCRIPTION_EXPAND,
  STRIPE_SUBSCRIPTION_OBJECT,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_WAITING_INVOICES,
  STRIPE_YES,
} from '#api/constants/stripe'
import { isTurnedDown, stripeFactsOf } from '#api/lib/dashboard/stripe-client'
import {
  isMissing,
  stripeCancelsAt,
  stripeChoiceOf,
  stripeIdOf,
  stripeItemsOf,
  stripeTime,
} from '#api/lib/dashboard/stripe-read'
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingChange,
  DashboardBillingOrder,
  DashboardPlanNext,
} from '#api/types/interfaces/dashboard'
import type {
  StripeHeld,
  StripeToldEvent,
} from '#api/types/interfaces/stripe'
import type {
  StripeClient,
  StripeInvoice,
  StripeInvoiceLine,
  StripeInvoiceStatus,
  StripeSchedule,
  StripeSchedulePhase,
  StripeSubscription,
  StripeSubscriptionItem,
} from '#api/types/types/stripe'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const stripeSeconds = (at: number): number => Math.floor(at / STRIPE_MS_PER_SECOND)

export const invoicesHeld = async (
  client: StripeClient,
  customer: string,
  status: StripeInvoiceStatus,
): Promise<StripeInvoice[]> => {
  try {
    return (await client.invoices.list({ customer, status, limit: STRIPE_LIST_MAX })).data
  } catch (cause) {
    if (isMissing(cause)) return []
    throw cause
  }
}

export const billedBy = ({ parent }: StripeInvoice): string =>
  stripeIdOf(parent?.subscription_details?.subscription)

export const isOurs = ({ parent }: StripeInvoice): boolean =>
  Boolean(parent?.subscription_details?.metadata?.[STRIPE_METADATA.WORKSPACE_ID])

const latestOf = ({ latest_invoice: latest }: StripeSubscription): StripeInvoice[] =>
  latest !== null && typeof latest === 'object' ? [latest] : []

const isLate = ({ status }: StripeSubscription): boolean => STRIPE_LATE_STATUSES.includes(status)

const lateBecause = async (
  client: StripeClient,
  subscription: StripeSubscription,
): Promise<StripeInvoice[]> => {
  if (!isLate(subscription)) return []
  const { data } = await client.invoices.list({
    subscription: subscription.id,
    limit: STRIPE_LIST_MAX,
  })
  const newest = data.find(({ status }) => STRIPE_SHOWN_INVOICES.includes(status ?? ''))
  return newest && newest.status !== STRIPE_INVOICE_STATUSES.PAID ? [newest] : []
}

const isFirstTry = (
  subscription: StripeSubscription,
  { id, metadata }: StripeInvoice,
): boolean =>
  metadata?.[STRIPE_METADATA.OWED] !== STRIPE_YES &&
  STRIPE_LIVE_STATUSES.includes(subscription.status) &&
  latestOf(subscription).some((latest) => latest.id === id)

const paymentGoes = async (client: StripeClient, invoice: string): Promise<boolean> => {
  try {
    const { data } = await client.invoicePayments.list({
      invoice,
      limit: STRIPE_LIST_MAX,
      expand: STRIPE_PAYMENTS_EXPAND,
    })
    return data.some(
      ({ payment: { payment_intent: made } }) =>
        made !== null && typeof made === 'object' && made.status === STRIPE_PAYMENT_GOES,
    )
  } catch (cause) {
    if (!isTurnedDown(cause)) throw cause
    log.error('billing_payment_unread', { invoiceId: invoice, ...stripeFactsOf(cause) })
    return false
  }
}

const payingOf = async (
  client: StripeClient,
  subscription: StripeSubscription,
  open: StripeInvoice[],
): Promise<string[]> => {
  const tried = open.filter(({ attempted }) => attempted)
  const goes = await Promise.all(
    tried.map((invoice) => isFirstTry(subscription, invoice) || paymentGoes(client, invoice.id)),
  )
  return tried.filter((_invoice, place) => goes[place]).map(({ id }) => id)
}

export const stripeHeldOf = async (
  client: StripeClient,
  customer: string,
  subscriptionId: string,
): Promise<StripeHeld> => {
  const [subscription, open] = await Promise.all([
    client.subscriptions.retrieve(subscriptionId, { expand: STRIPE_SUBSCRIPTION_EXPAND }),
    invoicesHeld(client, customer, STRIPE_INVOICE_STATUSES.OPEN),
  ])
  const isOwn = (invoice: StripeInvoice): boolean => billedBy(invoice) === subscriptionId
  const own = open.filter(isOwn)
  const [because, paying] = await Promise.all([
    lateBecause(client, subscription),
    payingOf(client, subscription, open),
  ])
  return {
    subscription,
    open: [...own, ...because.filter(({ id }) => !own.some((invoice) => invoice.id === id))],
    older: open.filter((invoice) => isOurs(invoice) && !isOwn(invoice)),
    paying,
  }
}

export const orderMetadata = (
  order: DashboardBillingOrder | undefined,
): Record<string, string> =>
  order
    ? {
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_USER_ID]: order.userId,
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_MEMBER_ID]: order.memberId,
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_NAME]: order.name,
      }
    : {}

const orderOfMetadata = (metadata: Record<string, string>): DashboardBillingOrder | null => {
  const userId = metadata[DASHBOARD_BILLING_ORDER_KEYS.ORDER_USER_ID]
  const memberId = metadata[DASHBOARD_BILLING_ORDER_KEYS.ORDER_MEMBER_ID]
  const name = metadata[DASHBOARD_BILLING_ORDER_KEYS.ORDER_NAME]
  return userId && memberId && name ? { userId, memberId, name } : null
}

export const subscriptionToldOf = (event: StripeToldEvent): string => {
  const told = event.data?.object
  if (!told) return ''
  if (told.object === STRIPE_SUBSCRIPTION_OBJECT) return stripeIdOf(told.id)
  return (
    stripeIdOf(told.subscription) ||
    stripeIdOf(told.released_subscription) ||
    stripeIdOf(told.parent?.subscription_details?.subscription)
  )
}

export const cardChangedOf = ({ type, data }: StripeToldEvent): string => {
  const before = data?.previous_attributes?.invoice_settings
  const changed = before !== undefined && before !== null && 'default_payment_method' in before
  return type === STRIPE_EVENTS.CUSTOMER_UPDATED && changed ? stripeIdOf(data?.object?.id) : ''
}

export const stripeScheduleOf = (subscription: StripeSubscription): StripeSchedule | null =>
  typeof subscription.schedule === 'object' ? subscription.schedule : null

export const stripeLaterPhase = (schedule: StripeSchedule | null): StripeSchedulePhase | null => {
  const ends = schedule?.current_phase?.end_date
  return schedule?.phases.find((phase) => phase.start_date === ends) ?? null
}

export const stripeNextOf = (subscription: StripeSubscription): DashboardPlanNext | null => {
  const phase = stripeLaterPhase(stripeScheduleOf(subscription))
  const choice = stripeChoiceOf(
    phase?.metadata?.[STRIPE_METADATA.PLAN_ID],
    phase?.metadata?.[STRIPE_METADATA.INTERVAL],
  )
  return phase && choice ? { ...choice, startsAt: stripeTime(phase.start_date) } : null
}

export const isPlanLine = ({ pricing }: StripeInvoiceLine): boolean =>
  pricing?.price_details?.product.startsWith(STRIPE_PLAN_MARK) ?? false

export const billsPlan = ({ lines }: StripeInvoice): boolean =>
  lines.data.some((line) => line.amount > 0 && isPlanLine(line))

export const billsMore = ({ lines }: StripeInvoice): boolean =>
  lines.data.some((line) => line.amount > 0 && !isPlanLine(line))

const waitsFor = (reason: string, { billing_reason, status }: StripeInvoice): boolean =>
  billing_reason === reason && STRIPE_WAITING_INVOICES.includes(status ?? '')

const paidUntilOf = (
  { subscription, open }: StripeHeld,
  plan: StripeSubscriptionItem,
): number => {
  const renewing = [...latestOf(subscription), ...open].some(
    (invoice) => waitsFor(STRIPE_RENEWAL_REASON, invoice) && billsPlan(invoice),
  )
  return stripeTime(renewing ? plan.current_period_start : plan.current_period_end)
}

export const stripePaying = ({ open, paying }: StripeHeld): boolean =>
  open.some(({ id }) => paying.includes(id))

const failedIn = ({ paying }: StripeHeld, invoices: StripeInvoice[]): StripeInvoice[] =>
  invoices.filter(({ id, attempted }) => attempted && !paying.includes(id))

const failedOf = (held: StripeHeld): StripeInvoice[] => failedIn(held, held.open)

const isGivenUp = ({ created }: StripeInvoice): boolean =>
  stripeSeconds(Date.now()) - created > STRIPE_GIVEN_UP_S

export const stripeExtrasUnpaid = (held: StripeHeld): StripeInvoice[] => {
  const failed = failedOf(held)
  return failed.some(billsPlan) ? [] : failed
}

export const stripePlanUnpaid = (held: StripeHeld): boolean =>
  failedOf(held).some(billsPlan) ||
  (isLate(held.subscription) &&
    stripeExtrasUnpaid(held).length === 0 &&
    held.open.some(billsPlan))

export const stripeEnded = (held: StripeHeld): boolean =>
  held.subscription.status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED ||
  (held.subscription.status === STRIPE_SUBSCRIPTION_STATUSES.UNPAID &&
    failedOf(held).some((invoice) => billsPlan(invoice) && isGivenUp(invoice)))

export const stripeOwes = (held: StripeHeld): boolean => {
  const ended = stripeEnded(held)
  const own = failedOf(held).filter((invoice) => ended || !billsPlan(invoice))
  return [...failedIn(held, held.older), ...own].some(billsMore)
}

export const stripeActive = (held: StripeHeld): boolean =>
  !stripePlanUnpaid(held) &&
  [...STRIPE_LIVE_STATUSES, ...STRIPE_LATE_STATUSES].includes(held.subscription.status)

export const stripeStarting = (subscription: StripeSubscription): boolean =>
  STRIPE_PENDING_STATUSES.includes(subscription.status) ||
  latestOf(subscription).some((invoice) => waitsFor(STRIPE_FIRST_REASON, invoice))

export const stripeChangeOf = (held: StripeHeld, toldAt: number): DashboardBillingChange | null => {
  const { subscription } = held
  const { metadata } = subscription
  const workspaceId = metadata[STRIPE_METADATA.WORKSPACE_ID] ?? ''
  const items = stripeItemsOf(subscription)
  if (!workspaceId || !items || stripeStarting(subscription)) return null
  const cancelsAt = stripeCancelsAt(subscription, items.plan)
  const order = orderOfMetadata(metadata)
  return {
    workspaceId,
    subscriptionId: subscription.id,
    customerId: stripeIdOf(subscription.customer),
    toldAt,
    planId: items.choice.planId,
    interval: items.choice.interval,
    active: stripeActive(held),
    ended: stripeEnded(held),
    overdue: stripePlanUnpaid(held),
    owes: stripeOwes(held),
    cancelsAt,
    next: cancelsAt === null ? stripeNextOf(subscription) : null,
    renewsAt: paidUntilOf(held, items.plan),
    ...(order ? { order } : {}),
  }
}
