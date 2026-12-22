import {
  DASHBOARD_BILLING_FLAT,
  DASHBOARD_BILLING_HEARD,
  DASHBOARD_BILLING_HOOK_PROBLEMS,
  DASHBOARD_BILLING_INCLUDED,
  DASHBOARD_BILLING_LINES,
  DASHBOARD_BILLING_LOCALE,
  DASHBOARD_BILLING_METERED,
  DASHBOARD_BILLING_NONE,
  DASHBOARD_BILLING_PAID,
  DASHBOARD_BILLING_PORTAL_PROBLEMS,
  DASHBOARD_BILLING_PRODUCTS,
  DASHBOARD_BILLING_PRORATION,
  DASHBOARD_BILLING_PUBLIC,
  DASHBOARD_BILLING_STOPS,
  DASHBOARD_BILLING_UNLIMITED,
  DASHBOARD_BILLING_YEARLY_SUFFIX,
  DASHBOARD_PLANS,
  dashboardPlanPriceCents,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import { POLAR_API_VERSION } from '#api/constants/polar'
import { PRODUCT_NAME } from '#api/constants/product-config'
import type { DashboardPlanOffer } from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingDifference,
  DashboardBillingHeld,
  DashboardBillingHookHeld,
  DashboardBillingLine,
  DashboardBillingPortalHeld,
  DashboardBillingWanted,
} from '#api/types/interfaces/dashboard-billing'
import type { DashboardBillingInterval } from '#api/types/types/dashboard-sets'

const lineOf = (
  { label, limitId, unit, each = 1 }: DashboardBillingLine,
  limits: DashboardPlanOffer['limits'],
): string => {
  const limit = limits[limitId]
  if (limit === undefined) return `- ${label}: ${DASHBOARD_BILLING_UNLIMITED}`
  const count = (limit / each).toLocaleString(DASHBOARD_BILLING_LOCALE)
  return `- ${label}: ${count}${unit ? ` ${unit}` : ''}`
}

const descriptionOf = (
  { limits, name }: DashboardPlanOffer,
  interval: DashboardBillingInterval,
): string =>
  [
    `The ${name} plan of ${PRODUCT_NAME}, the open source email platform, on our cloud. ${DASHBOARD_BILLING_INCLUDED}`,
    DASHBOARD_BILLING_LINES.map((line) => lineOf(line, limits)).join('\n'),
    `${DASHBOARD_BILLING_PAID[interval]} ${DASHBOARD_BILLING_STOPS}`,
  ].join('\n\n')

export const billingProductsWanted = (): DashboardBillingWanted[] =>
  DASHBOARD_BILLING_PRODUCTS.map((product) => {
    const plan = DASHBOARD_PLANS[product.planId]
    const yearly = product.interval === DASHBOARD_BILLING_INTERVALS.YEAR
    return {
      ...product,
      name: `${PRODUCT_NAME} ${plan.name}${yearly ? DASHBOARD_BILLING_YEARLY_SUFFIX : ''}`,
      description: descriptionOf(plan, product.interval),
      priceCents: dashboardPlanPriceCents(plan, product.interval),
    }
  })

export const billingDifferences = (
  wanted: DashboardBillingWanted,
  has: DashboardBillingHeld,
): DashboardBillingDifference[] =>
  [
    {
      what: 'billing period',
      has: has.interval ?? DASHBOARD_BILLING_NONE,
      wants: wanted.interval,
    },
    {
      what: 'price in cents',
      has: has.priceCents === null ? DASHBOARD_BILLING_NONE : String(has.priceCents),
      wants: String(wanted.priceCents),
    },
    {
      what: 'charge for what is used',
      has: has.metered ? DASHBOARD_BILLING_METERED : DASHBOARD_BILLING_FLAT,
      wants: DASHBOARD_BILLING_FLAT,
    },
    { what: 'visibility', has: has.visibility, wants: DASHBOARD_BILLING_PUBLIC },
    {
      what: 'description',
      has: has.description?.trim() || DASHBOARD_BILLING_NONE,
      wants: wanted.description,
    },
  ].filter((difference) => difference.has !== difference.wants)

export const billingHookProblems = (
  hooks: DashboardBillingHookHeld[],
  address: string,
): string[] => {
  const hook = hooks.find((entry) => entry.url === address)
  if (!hook) return [DASHBOARD_BILLING_HOOK_PROBLEMS.MISSING]
  return [
    hook.enabled ? '' : DASHBOARD_BILLING_HOOK_PROBLEMS.OFF,
    hook.version === POLAR_API_VERSION ? '' : DASHBOARD_BILLING_HOOK_PROBLEMS.VERSION,
    DASHBOARD_BILLING_HEARD.every((event) => hook.events.includes(event))
      ? ''
      : DASHBOARD_BILLING_HOOK_PROBLEMS.EVENTS,
    hook.refused ? DASHBOARD_BILLING_HOOK_PROBLEMS.REFUSED : '',
  ].filter(Boolean)
}

export const billingPortalProblems = (has: DashboardBillingPortalHeld): string[] =>
  [
    has.changes ? '' : DASHBOARD_BILLING_PORTAL_PROBLEMS.CLOSED,
    has.several ? DASHBOARD_BILLING_PORTAL_PROBLEMS.SEVERAL : '',
    has.proration === DASHBOARD_BILLING_PRORATION ? '' : DASHBOARD_BILLING_PORTAL_PROBLEMS.PRORATION,
    has.usage ? DASHBOARD_BILLING_PORTAL_PROBLEMS.USAGE : '',
  ].filter(Boolean)
