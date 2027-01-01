import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_BILLING_CENTS_OFF } from '#api/constants/dashboard-plans'
import { DASHBOARD_PAYMENT_ON_ITS_WAY } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_PLAN_IDS,
  DASHBOARD_PLAN_STARTS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import {
  STRIPE_CANCEL_TAKEN,
  STRIPE_CURRENCY,
  STRIPE_SUBSCRIPTION_STATUSES,
  STRIPE_UNPAID_END,
} from '#api/constants/stripe'
import { refused, refusedAs } from '#api/lib/dashboard/errors'
import {
  isDeclined,
  isTurnedDown,
  stripeFactsOf,
  stripePricesOf,
} from '#api/lib/dashboard/stripe-client'
import {
  stripeCancelsAt,
  stripeIdOf,
  stripeItemsOf,
  stripeTime,
} from '#api/lib/dashboard/stripe-read'
import {
  cancelPlanned,
  cancelTaken,
  movedLater,
  movedNow,
  scheduleReleased,
} from '#api/lib/dashboard/stripe-steps'
import {
  stripeHeldOf,
  stripeNextOf,
  stripeOwes,
  stripePaying,
  stripePlanUnpaid,
  stripeScheduleOf,
} from '#api/lib/dashboard/stripe-subscription'
import { moveNowParams, planStartOf } from '#api/lib/dashboard/stripe-switch'
import { createLog } from '#api/lib/log'
import type { DashboardPlanMove, DashboardPlanMoveRequest } from '#api/types/interfaces/dashboard'
import type { DashboardBillingAlone } from '#api/types/types/dashboard'
import type {
  StripeHeld,
  StripeItems,
  StripeMove,
  StripePlanChoice,
  StripePlanPrices,
} from '#api/types/interfaces/stripe'
import type {
  StripeClient,
  StripeInvoice,
  StripeStep,
  StripeSubscription,
} from '#api/types/types/stripe'

const log = createLog(DASHBOARD_LOG_SCOPE)

const itemsMovable = (held: StripeHeld, to: StripePlanChoice): StripeItems => {
  const items = stripeItemsOf(held.subscription)
  if (!items || held.subscription.status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED) {
    throw refused(DASHBOARD_REFUSALS.NOT_SUBSCRIBED)
  }
  const late = stripePlanUnpaid(held) || stripeOwes(held)
  if (late && to.planId !== DASHBOARD_PLAN_IDS.FREE) throw refused(DASHBOARD_REFUSALS.PLAN_OVERDUE)
  return items
}

const isSame = (one: StripePlanChoice, other: StripePlanChoice): boolean =>
  one.planId === other.planId && one.interval === other.interval

const alreadyChosen = (
  to: StripePlanChoice,
  now: StripePlanChoice,
  later: StripePlanChoice | null,
  cancels: boolean,
): boolean =>
  to.planId === DASHBOARD_PLAN_IDS.FREE ? cancels : !cancels && isSame(later ?? now, to)

const moveIn = (held: StripeHeld, { planId, interval }: DashboardPlanMoveRequest): StripeMove => {
  const to: StripePlanChoice = { planId, interval }
  const items = itemsMovable(held, to)
  const later = stripeNextOf(held.subscription)
  const cancels = stripeCancelsAt(held.subscription, items.plan) !== null
  const unpaid = stripePlanUnpaid(held)
  if (!unpaid && alreadyChosen(to, items.choice, later, cancels)) {
    throw refused(DASHBOARD_REFUSALS.PLAN_CURRENT)
  }
  const starts = unpaid ? DASHBOARD_PLAN_STARTS.NOW : planStartOf(items.choice, to)
  if (starts === DASHBOARD_PLAN_STARTS.NOW && stripePaying(held)) {
    throw refusedAs(DASHBOARD_REFUSALS.PLAN_OVERDUE, DASHBOARD_PAYMENT_ON_ITS_WAY)
  }
  return {
    subscription: held.subscription,
    items,
    to,
    later,
    cancels,
    unpaid,
    starts,
  }
}

const moveOf = async (
  client: StripeClient,
  request: DashboardPlanMoveRequest,
): Promise<StripeMove> =>
  moveIn(await stripeHeldOf(client, request.customerId, request.subscriptionId), request)

const answerOf = (
  { items, starts }: StripeMove,
  invoice: StripeInvoice | null = null,
): DashboardPlanMove => ({
  starts,
  startsAt:
    starts === DASHBOARD_PLAN_STARTS.RENEWAL
      ? stripeTime(items.plan.current_period_end)
      : Date.now(),
  dueCents: Math.max(0, invoice?.amount_due ?? 0),
  creditCents: Math.max(0, -(invoice?.total ?? 0)),
  currency: invoice?.currency ?? STRIPE_CURRENCY,
})

const chargesNow = ({ starts, unpaid }: StripeMove): boolean =>
  starts === DASHBOARD_PLAN_STARTS.NOW && !unpaid

const movePriced = async (
  client: StripeClient,
  move: StripeMove,
  prices: StripePlanPrices,
): Promise<DashboardPlanMove> => {
  const { items, billing_cycle_anchor, proration_behavior } = moveNowParams(move, prices)
  const invoice = await client.invoices.createPreview({
    subscription: move.subscription.id,
    subscription_details: {
      items,
      billing_cycle_anchor,
      proration_behavior,
      ...(move.cancels ? STRIPE_CANCEL_TAKEN : {}),
    },
  })
  return answerOf(move, invoice)
}

export const movePreviewed = async (
  client: StripeClient,
  secretKey: string,
  request: DashboardPlanMoveRequest,
): Promise<DashboardPlanMove> => {
  const move = await moveOf(client, request)
  if (!chargesNow(move)) return answerOf(move)
  return movePriced(client, move, await stripePricesOf(client, secretKey, move.to))
}

const stepsOf = (
  client: StripeClient,
  move: StripeMove,
  prices: StripePlanPrices | null,
): StripeStep[] => {
  const { subscription, items, to, cancels, unpaid, starts } = move
  if (unpaid) {
    return [() => client.subscriptions.cancel(subscription.id, STRIPE_UNPAID_END).then(() => null)]
  }
  const schedule = stripeScheduleOf(subscription)
  const waits = starts === DASHBOARD_PLAN_STARTS.RENEWAL
  if (prices && waits && !cancels) {
    return [() => movedLater(client, { subscription, items, schedule }, to, prices)]
  }
  const steps: StripeStep[] = schedule ? [() => scheduleReleased(client, schedule)] : []
  if (!prices) {
    steps.push(() => cancelPlanned(client, subscription))
    return steps
  }
  if (starts === DASHBOARD_PLAN_STARTS.NOW) {
    steps.push(() => movedNow(client, move, prices))
    return steps
  }
  if (cancels) steps.push(() => cancelTaken(client, subscription))
  if (waits) {
    steps.push(() => movedLater(client, { subscription, items, schedule: null }, to, prices))
  }
  return steps
}

const isMade = ({ to, unpaid }: StripeMove, { subscription }: StripeHeld): boolean => {
  if (subscription.status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED) return unpaid
  const items = stripeItemsOf(subscription)
  if (unpaid || !items) return false
  const cancels = stripeCancelsAt(subscription, items.plan) !== null
  return alreadyChosen(to, items.choice, stripeNextOf(subscription), cancels)
}

const invoiceMade = (
  move: StripeMove,
  { subscription: { latest_invoice: latest } }: StripeHeld,
): StripeInvoice | null => (chargesNow(move) && typeof latest === 'object' ? latest : null)

const putBack = async (
  client: StripeClient,
  { later, cancels, items: had, subscription: before }: StripeMove,
  laterPrices: StripePlanPrices | null,
  subscription: StripeSubscription,
): Promise<void> => {
  const items = stripeItemsOf(subscription)
  const stays =
    items !== null &&
    subscription.status !== STRIPE_SUBSCRIPTION_STATUSES.CANCELED &&
    isSame(items.choice, had.choice) &&
    items.plan.current_period_end === had.plan.current_period_end
  if (!items || !stays) return
  const schedule = stripeScheduleOf(subscription)
  if (cancels) {
    if (stripeCancelsAt(subscription, items.plan) !== null) return
    if (schedule) await scheduleReleased(client, schedule)
    await cancelPlanned(client, subscription, {
      cancel_at: before.cancel_at ?? had.plan.current_period_end,
    })
    return
  }
  if (!later || stripeNextOf(subscription)) return
  if (!laterPrices) throw refused(DASHBOARD_REFUSALS.PLAN_UNSOLD)
  await movedLater(client, { subscription, items, schedule }, later, laterPrices)
}

const afterFailure = async (
  client: StripeClient,
  move: StripeMove,
  laterPrices: StripePlanPrices | null,
  cause: unknown,
  touched: boolean,
): Promise<StripeInvoice | null> => {
  if (!touched && isDeclined(cause)) throw cause
  const { subscription, to, later, cancels } = move
  try {
    const held = await stripeHeldOf(client, stripeIdOf(subscription.customer), subscription.id)
    if (isMade(move, held)) return invoiceMade(move, held)
    if (touched) await putBack(client, move, laterPrices, held.subscription)
  } catch (error) {
    if (!touched) throw cause
    log.error('billing_move_lost', {
      subscriptionId: subscription.id,
      to,
      later,
      cancels,
      ...stripeFactsOf(error),
    })
    throw refused(DASHBOARD_REFUSALS.PLAN_UNSURE)
  }
  throw cause
}

const moveDone = async (
  client: StripeClient,
  secretKey: string,
  move: StripeMove,
  shownCents: number | null,
): Promise<DashboardPlanMove> => {
  const { to, later } = move
  const [prices, laterPrices] = await Promise.all([
    to.planId === DASHBOARD_PLAN_IDS.FREE ? null : stripePricesOf(client, secretKey, to),
    later && stripePricesOf(client, secretKey, later).catch(() => null),
  ])
  if (prices && shownCents !== null && chargesNow(move)) {
    const { dueCents } = await movePriced(client, move, prices)
    if (dueCents > shownCents + DASHBOARD_BILLING_CENTS_OFF) {
      throw refused(DASHBOARD_REFUSALS.AMOUNT_CHANGED)
    }
  }
  let touched = false
  let invoice: StripeInvoice | null = null
  try {
    for (const step of stepsOf(client, move, prices)) {
      invoice = await step()
      touched = true
    }
  } catch (cause) {
    invoice = await afterFailure(
      client,
      move,
      laterPrices,
      cause,
      touched || !isTurnedDown(cause),
    )
  }
  return answerOf(move, invoice)
}

export const moveMade = async (
  client: StripeClient,
  secretKey: string,
  request: DashboardPlanMoveRequest,
  shownCents: number | null,
  alone: DashboardBillingAlone,
): Promise<DashboardPlanMove> => {
  const move = await moveOf(client, request)
  if (!move.unpaid) return moveDone(client, secretKey, move, shownCents)
  return alone(async () => {
    const held = await stripeHeldOf(client, request.customerId, request.subscriptionId)
    if (isMade(move, held)) return answerOf(move)
    return moveDone(client, secretKey, moveIn(held, request), shownCents)
  })
}
