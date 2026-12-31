import { DASHBOARD_PLAN_ORDER } from '#api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_PLAN_STARTS,
} from '#api/constants/dashboard-sets'
import { STRIPE_METADATA } from '#api/constants/stripe'
import { stripeIdOf } from '#api/lib/dashboard/stripe-read'
import type {
  StripeDiscounted,
  StripeItems,
  StripeMove,
  StripePlanChoice,
  StripePlanPrices,
} from '#api/types/interfaces/stripe'
import type {
  StripeHeldDiscount,
  StripePhaseItem,
  StripePhaseParams,
  StripeSchedule,
  StripeSchedulePhase,
  StripeSubscription,
  StripeUpdateItem,
  StripeUpdateParams,
} from '#api/types/types/stripe'
import type { DashboardPlanStart } from '#api/types/types/dashboard-sets'

const sizeOf = ({ planId }: StripePlanChoice): number => DASHBOARD_PLAN_ORDER.indexOf(planId)

export const planStartOf = (now: StripePlanChoice, to: StripePlanChoice): DashboardPlanStart => {
  if (to.planId === DASHBOARD_PLAN_IDS.FREE) return DASHBOARD_PLAN_STARTS.RENEWAL
  const larger = sizeOf(to) - sizeOf(now)
  if (larger === 0 && to.interval === now.interval) return DASHBOARD_PLAN_STARTS.KEPT
  if (larger > 0) return DASHBOARD_PLAN_STARTS.NOW
  return larger === 0 && to.interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? DASHBOARD_PLAN_STARTS.NOW
    : DASHBOARD_PLAN_STARTS.RENEWAL
}

const choiceMetadata = ({ planId, interval }: StripePlanChoice): Record<string, string> => ({
  [STRIPE_METADATA.PLAN_ID]: planId,
  [STRIPE_METADATA.INTERVAL]: interval,
})

const extraItems = ({ extra }: StripeItems, wanted: string | null): StripeUpdateItem[] => {
  if (!extra) return wanted ? [{ price: wanted }] : []
  if (!wanted) return [{ id: extra.id, deleted: true }]
  return extra.price.id === wanted ? [] : [{ id: extra.id, price: wanted }]
}

export const keptCancelParams = (
  subscription: StripeSubscription,
): Pick<StripeUpdateParams, 'cancel_at' | 'cancel_at_period_end'> =>
  subscription.cancel_at_period_end ? { cancel_at_period_end: false } : { cancel_at: '' }

export const moveNowParams = (
  { subscription, items, to, cancels }: StripeMove,
  prices: StripePlanPrices,
): StripeUpdateParams => ({
  items: [{ id: items.plan.id, price: prices.plan }, ...extraItems(items, prices.extra)],
  billing_cycle_anchor: { type: 'now' },
  proration_behavior: 'always_invoice',
  payment_behavior: 'error_if_incomplete',
  off_session: true,
  metadata: choiceMetadata(to),
  ...(cancels ? keptCancelParams(subscription) : {}),
})

const currentPhaseOf = ({ phases, current_phase }: StripeSchedule): StripeSchedulePhase[] => {
  const current = phases.find(({ start_date }) => start_date === current_phase?.start_date)
  return current ? [current] : phases.slice(0, 1)
}

const discountsKept = (held: StripeHeldDiscount[]): StripeDiscounted => {
  const discounts = held.map(({ discount, coupon, promotion_code }) => {
    if (discount) return { discount: stripeIdOf(discount) }
    return coupon
      ? { coupon: stripeIdOf(coupon) }
      : { promotion_code: stripeIdOf(promotion_code) }
  })
  return discounts.length > 0 ? { discounts } : {}
}

const phaseItemsOf = (phase: StripeSchedulePhase): StripePhaseItem[] =>
  phase.items.map(({ price, quantity, discounts }) => ({
    price: stripeIdOf(price),
    ...(quantity === undefined ? {} : { quantity }),
    ...discountsKept(discounts),
  }))

export const laterPhases = (
  schedule: StripeSchedule,
  subscription: StripeSubscription,
  items: StripeItems,
  to: StripePlanChoice,
  prices: StripePlanPrices,
): StripePhaseParams[] => [
  ...currentPhaseOf(schedule).map((phase) => ({
    items: phaseItemsOf(phase),
    start_date: phase.start_date,
    end_date: items.plan.current_period_end,
    metadata: subscription.metadata,
    ...discountsKept(phase.discounts),
  })),
  {
    ...discountsKept(currentPhaseOf(schedule).flatMap(({ discounts }) => discounts)),
    items: [{ price: prices.plan, quantity: 1 }, ...(prices.extra ? [{ price: prices.extra }] : [])],
    duration: { interval: to.interval, interval_count: 1 },
    proration_behavior: 'create_prorations',
    metadata: { ...subscription.metadata, ...choiceMetadata(to) },
    ...(to.interval === items.choice.interval ? {} : { billing_cycle_anchor: 'phase_start' }),
  },
]
