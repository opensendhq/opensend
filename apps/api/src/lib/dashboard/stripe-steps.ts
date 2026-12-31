import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import { stripeIdOf } from '#api/lib/dashboard/stripe-read'
import { currentPhaseOf, laterPhases, moveNowParams } from '#api/lib/dashboard/stripe-switch'
import {
  STRIPE_CANCEL_PLANNED,
  STRIPE_CANCEL_TAKEN,
  STRIPE_IDEMPOTENCY_JOIN,
  STRIPE_LATEST_INVOICE,
  STRIPE_MOVE_PRESS_S,
  STRIPE_MOVE_STEP,
} from '#api/constants/stripe'
import { isDeclined, isReplayed } from '#api/lib/dashboard/stripe-client'
import { stripeSeconds } from '#api/lib/dashboard/stripe-subscription'
import type {
  StripeItems,
  StripeMove,
  StripePlanChoice,
  StripePlanned,
  StripePlanPrices,
} from '#api/types/interfaces/stripe'
import type {
  StripeCancelParams,
  StripeClient,
  StripeInvoice,
  StripeSchedule,
  StripeScheduleParams,
  StripeSubscription,
} from '#api/types/types/stripe'

export const isManaged = ({ managed_payments }: StripeSubscription): boolean =>
  managed_payments?.enabled === true

export const scheduleSettings = (
  subscription: StripeSubscription,
  card: string = stripeIdOf(subscription.default_payment_method),
): Pick<StripeScheduleParams, 'default_settings'> =>
  isManaged(subscription)
    ? {}
    : {
        default_settings: {
          automatic_tax: { enabled: subscription.automatic_tax.enabled },
          ...(card ? { default_payment_method: card } : {}),
        },
      }

export const scheduleReleased = async (
  client: StripeClient,
  { id }: StripeSchedule,
  keepsCancel: boolean = false,
): Promise<null> => {
  await client.subscriptionSchedules.release(id, keepsCancel ? { preserve_cancel_date: true } : {})
  return null
}

export const cancelPlanned = async (
  client: StripeClient,
  { id }: StripeSubscription,
  planned: StripeCancelParams = STRIPE_CANCEL_PLANNED,
): Promise<null> => {
  await client.subscriptions.update(id, { ...planned, proration_behavior: 'none' })
  return null
}

export const cancelTaken = (
  client: StripeClient,
  subscription: StripeSubscription,
): Promise<null> => cancelPlanned(client, subscription, STRIPE_CANCEL_TAKEN)

const holdsPlan = (schedule: StripeSchedule, { plan }: StripeItems): boolean =>
  currentPhaseOf(schedule).some(({ items }) =>
    items.some(({ price }) => stripeIdOf(price) === plan.price.id),
  )

export const movedLater = async (
  client: StripeClient,
  { subscription, items, schedule: attached }: StripePlanned,
  to: StripePlanChoice,
  prices: StripePlanPrices,
): Promise<null> => {
  const schedule =
    attached ??
    (await client.subscriptionSchedules.create({ from_subscription: subscription.id }))
  try {
    if (!holdsPlan(schedule, items)) throw refused(DASHBOARD_REFUSALS.PLAN_UNSURE)
    await client.subscriptionSchedules.update(schedule.id, {
      end_behavior: 'release',
      proration_behavior: 'none',
      ...scheduleSettings(subscription),
      phases: laterPhases(schedule, subscription, items, to, prices),
    })
  } catch (cause) {
    if (!attached) await scheduleReleased(client, schedule).catch(() => undefined)
    throw cause
  }
  return null
}

export const movedNow = async (
  client: StripeClient,
  move: StripeMove,
  prices: StripePlanPrices,
): Promise<StripeInvoice | null> => {
  const { id } = move.subscription
  const press = Math.floor(stripeSeconds(Date.now()) / STRIPE_MOVE_PRESS_S)
  const key = [STRIPE_MOVE_STEP, id, prices.plan, press]
  const asked = (parts: (string | number)[]): Promise<StripeSubscription> =>
    client.subscriptions.update(
      id,
      { ...moveNowParams(move, prices), expand: [STRIPE_LATEST_INVOICE] },
      { idempotencyKey: parts.join(STRIPE_IDEMPOTENCY_JOIN) },
    )
  const moved = await asked(key).catch((cause) => {
    if (!isDeclined(cause) || !isReplayed(cause)) throw cause
    return asked([...key, Date.now()])
  })
  return typeof moved.latest_invoice === 'object' ? moved.latest_invoice : null
}
