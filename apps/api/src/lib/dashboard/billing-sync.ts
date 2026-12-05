import {
  DASHBOARD_BILLING_PRODUCTS,
  DASHBOARD_BILLING_TRAILING_ZEROS,
  DASHBOARD_BILLING_UNIT_DIGITS,
  DASHBOARD_BILLING_YEARLY_SUFFIX,
  DASHBOARD_EXTRA_EMAILS_UNIT,
  DASHBOARD_PLANS,
  dashboardPlanPriceCents,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import { PRODUCT_NAME } from '#api/constants/product-config'
import type {
  DashboardBillingDifference,
  DashboardBillingHeld,
  DashboardBillingWanted,
} from '#api/types/interfaces/dashboard-billing'

export const billingUnitAmount = (extraEmailCents: number): string =>
  (extraEmailCents / DASHBOARD_EXTRA_EMAILS_UNIT)
    .toFixed(DASHBOARD_BILLING_UNIT_DIGITS)
    .replace(DASHBOARD_BILLING_TRAILING_ZEROS, '')

export const billingProductsWanted = (): DashboardBillingWanted[] =>
  DASHBOARD_BILLING_PRODUCTS.map((product) => {
    const plan = DASHBOARD_PLANS[product.planId]
    const yearly = product.interval === DASHBOARD_BILLING_INTERVALS.YEAR
    return {
      ...product,
      name: `${PRODUCT_NAME} ${plan.name}${yearly ? DASHBOARD_BILLING_YEARLY_SUFFIX : ''}`,
      priceCents: dashboardPlanPriceCents(plan, product.interval),
      unitAmount: plan.extraEmailCents === null ? null : billingUnitAmount(plan.extraEmailCents),
    }
  })

export const billingDifferences = (
  wanted: DashboardBillingWanted,
  has: DashboardBillingHeld,
): DashboardBillingDifference[] =>
  [
    { what: 'billing period', has: has.interval ?? 'none', wants: wanted.interval },
    {
      what: 'price in cents',
      has: has.priceCents === null ? 'none' : String(has.priceCents),
      wants: String(wanted.priceCents),
    },
    {
      what: 'cents for one extra email',
      has: has.unitAmount === null ? 'none' : String(Number(has.unitAmount)),
      wants: wanted.unitAmount === null ? 'none' : String(Number(wanted.unitAmount)),
    },
  ].filter((difference) => difference.has !== difference.wants)
