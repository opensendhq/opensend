import {
  HOMEPAGE_CENTS_PER_UNIT,
  HOMEPAGE_COUNT_FORMAT,
  HOMEPAGE_PRICE_FORMAT,
} from '@/constants/homepage'
import {
  HOMEPAGE_MONEY_FORMAT,
  HOMEPAGE_MONTHS_FORMAT,
  HOMEPAGE_PRICING_TABLE_LIMITS,
  HOMEPAGE_SOLO_SEATS,
} from '@/constants/homepage-pricing'
import type { HomepagePlanQuestions } from '@/types/interfaces/homepage-questions'
import { dashboardStorageValue } from '@/lib/dashboard-format'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_EXTRA_EMAILS_UNIT,
  DASHBOARD_FEATURED_PLAN,
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardExtraEmailsOf,
  dashboardPlanCostCents,
  dashboardPlanFor,
  dashboardPlanMonthsFree,
  dashboardPlanPriceCents,
  dashboardPlanSends,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import type { DashboardPlanOffer } from '@repo/api/types/interfaces/dashboard'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const homepageCount = (count: number): string =>
  new Intl.NumberFormat(getLocale(), HOMEPAGE_COUNT_FORMAT).format(count)

export const homepageMoney = (cents: number): string =>
  new Intl.NumberFormat(
    getLocale(),
    cents % HOMEPAGE_CENTS_PER_UNIT === 0 ? HOMEPAGE_PRICE_FORMAT : HOMEPAGE_MONEY_FORMAT,
  ).format(cents / HOMEPAGE_CENTS_PER_UNIT)

const limitOf = (plan: DashboardPlanOffer, id: string): string => {
  const limit = plan.limits[id]
  if (limit === undefined) return m['homepage.pricing.unlimited']()
  return id === DASHBOARD_LIMIT_IDS.STORAGE ? dashboardStorageValue(limit) : homepageCount(limit)
}

const unitText = (): string => homepageCount(DASHBOARD_EXTRA_EMAILS_UNIT)

export const homepagePlanLines = (plan: DashboardPlanOffer): string[] => [
  m['homepage.pricing.emails']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.TRANSACTIONAL) }),
  m['homepage.pricing.contacts']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.CONTACTS) }),
  m['homepage.pricing.domains']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.DOMAINS) }),
  plan.limits[DASHBOARD_LIMIT_IDS.MEMBERS] === HOMEPAGE_SOLO_SEATS
    ? m['homepage.pricing.soloMember']()
    : m['homepage.pricing.members']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.MEMBERS) }),
]

export const homepagePlanPast = (plan: DashboardPlanOffer): string =>
  plan.extraEmailCents === null
    ? m['homepage.pricing.stopsLine']()
    : m['homepage.pricing.extraLine']({
        price: homepageMoney(plan.extraEmailCents),
        unit: unitText(),
      })

export const homepagePlanCaption = (interval: DashboardBillingInterval): string =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? m['homepage.pricing.yearLine']()
    : m['homepage.pricing.cloudLine']()

export const homepagePlanEstimate = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
  emails: number,
): string => {
  if (!dashboardPlanSends(plan, emails)) {
    return m['homepage.pricing.estimateStops']({
      limit: limitOf(plan, DASHBOARD_LIMIT_IDS.TRANSACTIONAL),
    })
  }
  const extra = dashboardExtraEmailsOf(plan, emails)
  const price = homepageMoney(dashboardPlanCostCents(plan, interval, emails))
  const count = homepageCount(emails)
  return extra === 0
    ? m['homepage.pricing.estimateCovers']({ count, price })
    : m['homepage.pricing.estimateExtra']({ count, price, extra: homepageCount(extra) })
}

export const homepageFitLine = (interval: DashboardBillingInterval, emails: number): string => {
  const plan = dashboardPlanFor(interval, emails)
  return m['homepage.pricing.fitLine']({
    plan: plan.name,
    price: homepageMoney(dashboardPlanCostCents(plan, interval, emails)),
  })
}

export const homepageYearlyLabel = (): string => {
  const months = dashboardPlanMonthsFree(DASHBOARD_PLANS[DASHBOARD_FEATURED_PLAN])
  return months > 0
    ? m['homepage.pricing.yearlySaving']({
        months: new Intl.NumberFormat(getLocale(), HOMEPAGE_MONTHS_FORMAT).format(months),
      })
    : m['homepage.pricing.yearly']()
}

const offers = (): DashboardPlanOffer[] => DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id])

export const homepagePricingHead = (): string[] => [
  m['homepage.pricing.tableHead'](),
  ...offers().map((plan) => plan.name),
]

export const homepagePricingRows = (): string[][] => [
  [
    m['homepage.pricing.rowMonth'](),
    ...offers().map((plan) =>
      homepageMoney(dashboardPlanPriceCents(plan, DASHBOARD_BILLING_INTERVALS.MONTH)),
    ),
  ],
  [
    m['homepage.pricing.rowYear'](),
    ...offers().map((plan) =>
      homepageMoney(dashboardPlanPriceCents(plan, DASHBOARD_BILLING_INTERVALS.YEAR)),
    ),
  ],
  ...HOMEPAGE_PRICING_TABLE_LIMITS.map((limit) => [
    limit.label(),
    ...offers().map((plan) => limitOf(plan, limit.id)),
  ]),
  [
    m['homepage.pricing.rowPast'](),
    ...offers().map((plan) =>
      plan.extraEmailCents === null ? m['homepage.pricing.pastStops']() : homepagePlanPast(plan),
    ),
  ],
]

export const homepagePlanCardLines = (plan: DashboardPlanOffer): string[] => [
  ...homepagePlanLines(plan),
  homepagePlanPast(plan),
]

export const homepagePlanQuestions = (): HomepagePlanQuestions => {
  const free = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE]
  const pro = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.PRO]
  const max = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.MAX]
  const year = DASHBOARD_BILLING_INTERVALS.YEAR

  return {
    free: {
      q: m['homepage.questions.freeQ'](),
      a: m['homepage.questions.freeA']({
        plan: free.name,
        emails: limitOf(free, DASHBOARD_LIMIT_IDS.TRANSACTIONAL),
        contacts: limitOf(free, DASHBOARD_LIMIT_IDS.CONTACTS),
        domains: limitOf(free, DASHBOARD_LIMIT_IDS.DOMAINS),
      }),
    },
    past: {
      q: m['homepage.pricing.pastQ'](),
      a: m['homepage.pricing.pastA']({
        free: free.name,
        limit: limitOf(free, DASHBOARD_LIMIT_IDS.TRANSACTIONAL),
        pro: pro.name,
        max: max.name,
        unit: unitText(),
        proRate: homepageMoney(pro.extraEmailCents ?? 0),
        maxRate: homepageMoney(max.extraEmailCents ?? 0),
      }),
    },
    yearly: {
      q: m['homepage.pricing.yearlyQ'](),
      a: m['homepage.pricing.yearlyA']({
        months: new Intl.NumberFormat(getLocale(), HOMEPAGE_MONTHS_FORMAT).format(
          dashboardPlanMonthsFree(pro),
        ),
        pro: pro.name,
        max: max.name,
        proYear: homepageMoney(dashboardPlanPriceCents(pro, year)),
        maxYear: homepageMoney(dashboardPlanPriceCents(max, year)),
      }),
    },
  }
}

export const homepagePricingQuestions = (): FaqEntry[] => {
  const plans = homepagePlanQuestions()

  return [
    plans.past,
    { q: m['homepage.pricing.marketingQ'](), a: m['homepage.pricing.marketingA']() },
    { q: m['homepage.pricing.receivedQ'](), a: m['homepage.pricing.receivedA']() },
    plans.yearly,
    { q: m['homepage.pricing.payQ'](), a: m['homepage.pricing.payA']() },
    { q: m['homepage.pricing.hostQ'](), a: m['homepage.pricing.hostA']() },
    { q: m['homepage.pricing.monthQ'](), a: m['homepage.pricing.monthA']() },
  ]
}
