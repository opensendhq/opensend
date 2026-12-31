import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { stripeExtraKey, stripePlanKey } from '#api/constants/stripe'
import type { DashboardPlanOffer } from '#api/types/interfaces/dashboard'

export const stripeSoldPlans = (): DashboardPlanOffer[] =>
  DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id]).filter((plan) => plan.priceCents > 0)

export const stripeMeteredPlans = (): DashboardPlanOffer[] =>
  stripeSoldPlans().filter((plan) => plan.extraEmailCents !== null)

export const stripeLookupKeys = (): string[] => [
  ...stripeSoldPlans().flatMap(({ id }) =>
    valuesOf(DASHBOARD_BILLING_INTERVALS).map((interval) => stripePlanKey(id, interval)),
  ),
  ...stripeMeteredPlans().map(({ id }) => stripeExtraKey(id)),
]
