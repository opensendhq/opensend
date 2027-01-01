import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import {
  STRIPE_CANCEL_PLANNED,
  STRIPE_CROSSED_S,
  STRIPE_EXTRA_STEP,
  STRIPE_IDEMPOTENCY_JOIN,
  STRIPE_INVOICE_STATUSES,
  STRIPE_LIST_MAX,
  STRIPE_METADATA,
  STRIPE_SUBSCRIPTION_EXPAND,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_UNPAID_END,
  STRIPE_UNPAID_NOTE,
  STRIPE_YES,
  stripeExtraKey,
} from '#api/constants/stripe'
import {
  isReplayed,
  isSettledNo,
  stripeCatalogOf,
  stripeFactsOf,
} from '#api/lib/dashboard/stripe-client'
import {
  collectedAfterAll,
  debtsLeft,
  isYoung,
  openPagesClosed,
} from '#api/lib/dashboard/stripe-customer'
import {
  billsMore,
  billsPlan,
  isMissing,
  isPlanOff,
  stripeCancelsAt,
  stripeIdOf,
  stripeItemsOf,
} from '#api/lib/dashboard/stripe-read'
import { scheduleReleased } from '#api/lib/dashboard/stripe-steps'
import {
  billedBy,
  invoicesHeld,
  stripeActive,
  stripeEnded,
  stripeExtrasUnpaid,
  stripeHeldOf,
  stripeLaterPhase,
  stripeScheduleOf,
  stripeSeconds,
} from '#api/lib/dashboard/stripe-subscription'
import { createLog } from '#api/lib/log'
import type { StripeHeld, StripeItems, StripeKept } from '#api/types/interfaces/stripe'
import type { DashboardBillingAlone } from '#api/types/types/dashboard'
import type {
  StripeClient,
  StripeInvoice,
  StripeSubscription,
} from '#api/types/types/stripe'

const log = createLog(DASHBOARD_LOG_SCOPE)

const isYearly = (subscription: StripeSubscription): boolean =>
  stripeItemsOf(subscription)?.choice.interval === DASHBOARD_BILLING_INTERVALS.YEAR

const yearNotKept = ({ id }: StripeSubscription, cause: unknown): void => {
  if (!isSettledNo(cause)) throw cause
  log.error('billing_year_cut', { subscriptionId: id, ...stripeFactsOf(cause) })
}

const cutCreditsGone = async (
  client: StripeClient,
  subscription: StripeSubscription,
): Promise<void> => {
  if (!isYearly(subscription)) return
  const now = stripeSeconds(Date.now())
  try {
    const { data } = await client.invoiceItems.list({
      customer: stripeIdOf(subscription.customer),
      pending: true,
      limit: STRIPE_LIST_MAX,
    })
    const credits = data.filter(
      ({ amount, proration, period, parent }) =>
        proration &&
        amount < 0 &&
        period.start > now &&
        stripeIdOf(parent?.subscription_details?.subscription) === subscription.id,
    )
    await Promise.all(credits.map(({ id }) => client.invoiceItems.del(id)))
  } catch (cause) {
    yearNotKept(subscription, cause)
  }
}

const cancelledWithTheYear = (
  client: StripeClient,
  { id }: StripeSubscription,
): Promise<StripeSubscription> =>
  client.subscriptions.update(id, {
    ...STRIPE_CANCEL_PLANNED,
    proration_behavior: 'none',
    expand: STRIPE_SUBSCRIPTION_EXPAND,
  })

const plannedMoveDropped = async (
  client: StripeClient,
  subscription: StripeSubscription,
): Promise<void> => {
  const schedule = stripeScheduleOf(subscription)
  if (!schedule) return
  try {
    await scheduleReleased(client, schedule, true)
  } catch (cause) {
    if (!isSettledNo(cause)) throw cause
  }
}

export const paidYearKept = async (
  client: StripeClient,
  held: StripeHeld,
): Promise<StripeHeld> => {
  const { subscription } = held
  const isOver = subscription.status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED
  if (!isYearly(subscription) || !subscription.cancel_at_period_end || isOver) return held
  try {
    await plannedMoveDropped(client, subscription)
    return { ...held, subscription: await cancelledWithTheYear(client, subscription) }
  } catch (cause) {
    yearNotKept(subscription, cause)
    return held
  }
}

const doublesEnded = async (
  client: StripeClient,
  { held: { subscription }, doubles }: StripeKept,
): Promise<void> => {
  for (const { id } of doubles) {
    log.error('billing_paid_twice', {
      customerId: stripeIdOf(subscription.customer),
      kept: subscription.id,
      ended: id,
    })
    await client.subscriptions.cancel(id, { prorate: true, invoice_now: true }).catch((cause) => {
      if (!isMissing(cause)) throw cause
    })
  }
}

const unpaidExtrasParked = async (client: StripeClient, held: StripeHeld): Promise<void> => {
  const unmarked = stripeExtrasUnpaid(held).filter(
    ({ status, metadata }) =>
      status === STRIPE_INVOICE_STATUSES.OPEN &&
      metadata?.[STRIPE_METADATA.OWED] !== STRIPE_YES,
  )
  await Promise.all(
    unmarked.map(({ id }) =>
      client.invoices.update(id, {
        auto_advance: false,
        metadata: { [STRIPE_METADATA.OWED]: STRIPE_YES },
      }),
    ),
  )
}

const draftsOf = async (
  client: StripeClient,
  { id, customer }: StripeSubscription,
): Promise<StripeInvoice[]> =>
  (await invoicesHeld(client, stripeIdOf(customer), STRIPE_INVOICE_STATUSES.DRAFT)).filter(
    (invoice) => billedBy(invoice) === id,
  )

const isLeftLying = ({ latest_invoice: latest }: StripeSubscription): boolean =>
  latest !== null &&
  typeof latest === 'object' &&
  latest.status === STRIPE_INVOICE_STATUSES.DRAFT &&
  !latest.auto_advance

const draftsCollected = async (
  client: StripeClient,
  subscription: StripeSubscription,
): Promise<void> => {
  const isUnpaid = subscription.status === STRIPE_SUBSCRIPTION_STATUSES.UNPAID
  if (!isUnpaid && !isLeftLying(subscription)) return
  await collectedAfterAll(client, await draftsOf(client, subscription))
}

const surplusGone = async (client: StripeClient, { surplus }: StripeItems): Promise<void> => {
  await Promise.all(
    surplus.map(({ id }) =>
      client.subscriptionItems.del(id, { proration_behavior: 'none' }).catch((cause) => {
        if (!isMissing(cause)) throw cause
      }),
    ),
  )
}

const extraItemAdded = async (
  client: StripeClient,
  subscription: StripeSubscription,
  price: string,
): Promise<void> => {
  const { id } = subscription
  const key = [STRIPE_EXTRA_STEP, id, price, stripeIdOf(subscription.latest_invoice)]
  const added = (parts: string[]): Promise<unknown> =>
    client.subscriptionItems.create(
      { subscription: id, price },
      { idempotencyKey: parts.join(STRIPE_IDEMPOTENCY_JOIN) },
    )
  try {
    await added(key)
  } catch (cause) {
    if (!isReplayed(cause)) throw cause
    if (stripeItemsOf(await client.subscriptions.retrieve(id))?.extra) return
    await added([...key, String(Date.now())])
  }
}

const extraItemInStep = async (
  client: StripeClient,
  secretKey: string,
  subscription: StripeSubscription,
  { choice, extra }: StripeItems,
): Promise<void> => {
  if (DASHBOARD_PLANS[choice.planId].extraEmailCents === null) {
    if (extra) await client.subscriptionItems.del(extra.id)
    return
  }
  if (extra?.price.metadata[STRIPE_METADATA.PLAN_ID] === choice.planId) return
  const { prices } = await stripeCatalogOf(client, secretKey)
  const price = prices[stripeExtraKey(choice.planId)]
  if (!price) {
    log.warn('billing_extra_price_missing', { planId: choice.planId })
    return
  }
  if (extra) {
    await client.subscriptionItems.update(extra.id, { price })
    return
  }
  await extraItemAdded(client, subscription, price)
}

const leftSettled = async (
  client: StripeClient,
  { subscription, open }: StripeHeld,
): Promise<void> => {
  if (!stripeItemsOf(subscription)) return
  const customerId = stripeIdOf(subscription.customer)
  const own = await draftsOf(client, subscription)
  for (const { id } of own.filter((invoice) => billsPlan(invoice) && billsMore(invoice))) {
    log.warn('billing_draft_left', { customerId, invoiceId: id })
  }
  const last = own.filter((invoice) => !billsPlan(invoice))
  await collectedAfterAll(client, [...last, ...(await debtsLeft(client, open))])
}

const isUnpaidEnd = (held: StripeHeld): boolean =>
  stripeItemsOf(held.subscription) !== null &&
  held.subscription.status !== STRIPE_SUBSCRIPTION_STATUSES.CANCELED &&
  stripeEnded(held)

export const unpaidEnded = async (
  client: StripeClient,
  held: StripeHeld,
  alone: DashboardBillingAlone,
): Promise<StripeHeld> => {
  if (!isUnpaidEnd(held)) return held
  const { id, customer } = held.subscription
  return alone(async () => {
    const now = await stripeHeldOf(client, stripeIdOf(customer), id)
    if (!isUnpaidEnd(now)) return now
    await cutCreditsGone(client, now.subscription)
    return { ...now, subscription: await client.subscriptions.cancel(id, STRIPE_UNPAID_END) }
  })
}

export const paidForNothing = async (
  client: StripeClient,
  { id, customer, ended_at: endedAt, cancellation_details: why }: StripeSubscription,
  invoiceId: string,
): Promise<void> => {
  if (!endedAt || !invoiceId) return
  const invoice = await client.invoices.retrieve(invoiceId)
  const { amount_paid: cents, status_transitions: turned } = invoice
  const isForPlan = billsPlan(invoice) && !isPlanOff(invoice)
  const crossed = why?.comment === STRIPE_UNPAID_NOTE ? STRIPE_CROSSED_S : 0
  if (!isForPlan || cents <= 0 || (turned.paid_at ?? 0) <= endedAt - crossed) return
  log.error('billing_paid_after_end', {
    customerId: stripeIdOf(customer),
    subscriptionId: id,
    invoiceId,
    cents,
  })
}

export const subscriptionTended = async (
  client: StripeClient,
  secretKey: string,
  kept: StripeKept,
): Promise<void> => {
  const { held, left } = kept
  if (left) await leftSettled(client, left)
  const { subscription } = held
  const items = stripeItemsOf(subscription)
  if (!items || subscription.status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED) return
  await cutCreditsGone(client, subscription)
  await doublesEnded(client, kept)
  if (!stripeActive(held)) return
  if (isYoung(subscription)) await openPagesClosed(client, stripeIdOf(subscription.customer))
  await unpaidExtrasParked(client, held)
  await draftsCollected(client, subscription)
  await surplusGone(client, items)
  await extraItemInStep(client, secretKey, subscription, items)
  const schedule = stripeScheduleOf(subscription)
  if (!schedule) return
  const cancels = stripeCancelsAt(subscription, items.plan) !== null
  const settled = schedule.phases.length > 1 && !stripeLaterPhase(schedule)
  if (cancels || settled) await scheduleReleased(client, schedule, true)
}
