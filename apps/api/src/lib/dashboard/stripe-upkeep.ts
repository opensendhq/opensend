import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import {
  STRIPE_EXTRA_STEP,
  STRIPE_IDEMPOTENCY_JOIN,
  STRIPE_INVOICE_STATUSES,
  STRIPE_METADATA,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_YES,
  stripeExtraKey,
} from '#api/constants/stripe'
import { isReplayed, stripeCatalogOf } from '#api/lib/dashboard/stripe-client'
import {
  collectedAfterAll,
  debtsLeft,
  isYoung,
  openPagesClosed,
} from '#api/lib/dashboard/stripe-customer'
import {
  isMissing,
  stripeCancelsAt,
  stripeIdOf,
  stripeItemsOf,
} from '#api/lib/dashboard/stripe-read'
import { scheduleReleased } from '#api/lib/dashboard/stripe-steps'
import {
  billedBy,
  billsPlan,
  invoicesHeld,
  stripeActive,
  stripeEnded,
  stripeExtrasUnpaid,
  stripeLaterPhase,
  stripeScheduleOf,
} from '#api/lib/dashboard/stripe-subscription'
import { createLog } from '#api/lib/log'
import type { StripeHeld, StripeItems, StripeKept } from '#api/types/interfaces/stripe'
import type { StripeClient, StripeSubscription } from '#api/types/types/stripe'

const log = createLog(DASHBOARD_LOG_SCOPE)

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
    (invoice) => invoice.metadata?.[STRIPE_METADATA.OWED] !== STRIPE_YES,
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
  const customer = stripeIdOf(subscription.customer)
  const drafts = await invoicesHeld(client, customer, STRIPE_INVOICE_STATUSES.DRAFT)
  const own = drafts.filter((invoice) => billedBy(invoice) === subscription.id)
  for (const { id } of own.filter(billsPlan)) {
    log.warn('billing_draft_left', { customerId: customer, invoiceId: id })
  }
  const last = own.filter((invoice) => !billsPlan(invoice))
  await collectedAfterAll(client, [...last, ...(await debtsLeft(client, open))])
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
  await doublesEnded(client, kept)
  if (stripeEnded(held)) {
    await client.subscriptions.cancel(subscription.id, { invoice_now: true })
    return
  }
  if (!stripeActive(held)) return
  if (isYoung(subscription)) await openPagesClosed(client, stripeIdOf(subscription.customer))
  await unpaidExtrasParked(client, held)
  const schedule = stripeScheduleOf(subscription)
  if (!schedule) {
    await extraItemInStep(client, secretKey, subscription, items)
    return
  }
  const cancels = stripeCancelsAt(subscription, items.plan) !== null
  const settled = schedule.phases.length > 1 && !stripeLaterPhase(schedule)
  if (cancels || settled) await scheduleReleased(client, schedule, true)
}
