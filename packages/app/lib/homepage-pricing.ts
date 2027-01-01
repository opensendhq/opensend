import {
  HOMEPAGE_CENTS_PER_UNIT,
  HOMEPAGE_COUNT_FORMAT,
  HOMEPAGE_PERCENT,
  HOMEPAGE_PRICE_FORMAT,
} from '@/constants/homepage'
import {
  HOMEPAGE_MILLION,
  HOMEPAGE_MILLIONS_FORMAT,
  HOMEPAGE_MONEY_FORMAT,
  HOMEPAGE_MONTHS_FORMAT,
  HOMEPAGE_ONE_DOMAIN,
  HOMEPAGE_PRICING_TABLE_LIMITS,
  HOMEPAGE_SOLO_SEATS,
} from '@/constants/homepage-pricing'
import type { HomepagePlanQuestions } from '@/types/interfaces/homepage-questions'
import { dashboardStorageValue } from '@/lib/dashboard-format'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_NOTICE_NEAR_SHARE } from '@repo/api/constants/dashboard-notice-marks'
import {
  DASHBOARD_EXTRA_EMAILS_UNIT,
  DASHBOARD_FEATURED_PLAN,
  DASHBOARD_LARGEST_PLAN,
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardExtraEmails,
  dashboardPlanCostCents,
  dashboardPlanEmails,
  dashboardPlanFor,
  dashboardPlanMonthlyCents,
  dashboardPlanMonthsFree,
  dashboardPlanSends,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_SUPPORT_EMAIL } from '@repo/api/constants/product-config'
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

const rateOf = (plan: DashboardPlanOffer): string =>
  new Intl.NumberFormat(getLocale(), HOMEPAGE_MONEY_FORMAT).format(
    (plan.extraEmailCents ?? 0) / HOMEPAGE_CENTS_PER_UNIT,
  )

const unitText = (): string => homepageCount(DASHBOARD_EXTRA_EMAILS_UNIT)

const limitOf = (plan: DashboardPlanOffer, id: string): string => {
  const limit = plan.limits[id]
  if (limit === undefined) return m['homepage.pricing.unlimited']()
  if (id === DASHBOARD_LIMIT_IDS.STORAGE) return dashboardStorageValue(limit)
  return limit < HOMEPAGE_MILLION
    ? homepageCount(limit)
    : new Intl.NumberFormat(getLocale(), HOMEPAGE_MILLIONS_FORMAT).format(limit)
}

const domainsOf = (plan: DashboardPlanOffer): string =>
  plan.limits[DASHBOARD_LIMIT_IDS.DOMAINS] === HOMEPAGE_ONE_DOMAIN
    ? m['homepage.pricing.oneDomain']()
    : m['homepage.pricing.domains']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.DOMAINS) })

export const homepagePlanLines = (plan: DashboardPlanOffer): string[] => [
  m['homepage.pricing.emails']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.TRANSACTIONAL) }),
  m['homepage.pricing.contacts']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.CONTACTS) }),
  domainsOf(plan),
  plan.limits[DASHBOARD_LIMIT_IDS.MEMBERS] === HOMEPAGE_SOLO_SEATS
    ? m['homepage.pricing.soloMember']()
    : m['homepage.pricing.members']({ count: limitOf(plan, DASHBOARD_LIMIT_IDS.MEMBERS) }),
]

const extraLineOf = (plan: DashboardPlanOffer): string =>
  m['homepage.pricing.extraLine']({ price: rateOf(plan), unit: unitText() })

const planPastLine = (plan: DashboardPlanOffer): string =>
  plan.extraEmailCents === null ? m['homepage.pricing.stopsLine']() : extraLineOf(plan)

export const homepagePlanCaption = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
): string => {
  if (plan.priceCents === 0) return m['homepage.pricing.cloudLine']()
  return interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? m['homepage.pricing.paidYearly']()
    : m['homepage.pricing.paidMonthly']()
}

export const homepagePlanOther = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
): string | undefined => {
  const { MONTH, YEAR } = DASHBOARD_BILLING_INTERVALS
  if (plan.priceCents === 0) return undefined
  return interval === YEAR
    ? m['homepage.pricing.orMonthly']({ price: homepageMoney(dashboardPlanMonthlyCents(plan, MONTH)) })
    : m['homepage.pricing.orYearly']({ price: homepageMoney(dashboardPlanMonthlyCents(plan, YEAR)) })
}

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
  const count = homepageCount(emails)
  const extra = dashboardExtraEmails(plan, emails)
  return extra === 0
    ? m['homepage.pricing.estimateCovers']({ count })
    : m['homepage.pricing.estimateExtra']({
        count,
        price: homepageMoney(dashboardPlanCostCents(plan, interval, emails)),
        extra: homepageCount(extra),
      })
}

export const homepageLargestEmails = (): string =>
  homepageCount(dashboardPlanEmails(DASHBOARD_PLANS[DASHBOARD_LARGEST_PLAN]))

export const homepageFitLine = (interval: DashboardBillingInterval, emails: number): string => {
  const plan = dashboardPlanFor(emails, interval)
  if (!plan) return m['homepage.pricing.fitEnterprise']()
  const fit = {
    plan: plan.name,
    price: homepageMoney(dashboardPlanCostCents(plan, interval, emails)),
  }
  return plan.priceCents > 0 && interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? m['homepage.pricing.fitLineYearly'](fit)
    : m['homepage.pricing.fitLine'](fit)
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
    m['homepage.pricing.rowYear'](),
    ...offers().map((plan) =>
      homepageMoney(dashboardPlanMonthlyCents(plan, DASHBOARD_BILLING_INTERVALS.YEAR)),
    ),
  ],
  [
    m['homepage.pricing.rowMonth'](),
    ...offers().map((plan) =>
      homepageMoney(dashboardPlanMonthlyCents(plan, DASHBOARD_BILLING_INTERVALS.MONTH)),
    ),
  ],
  ...HOMEPAGE_PRICING_TABLE_LIMITS.map((limit) => [
    limit.label(),
    ...offers().map((plan) => limitOf(plan, limit.id)),
  ]),
  [
    m['homepage.pricing.rowAgent'](),
    ...offers().map((plan) => homepageCount(plan.aiPerDay)),
  ],
  [
    m['homepage.pricing.rowWriting'](),
    ...offers().map((plan) => homepageCount(plan.aiPerDay)),
  ],
  [
    m['homepage.pricing.rowAiSteps'](),
    ...offers().map((plan) => homepageCount(plan.aiStepsPerDay)),
  ],
  [m['homepage.pricing.rowDaily'](), ...offers().map(() => m['homepage.pricing.dailyNone']())],
  [
    m['homepage.pricing.rowPast'](),
    ...offers().map((plan) =>
      plan.extraEmailCents === null ? m['homepage.pricing.pastStops']() : extraLineOf(plan),
    ),
  ],
]

export const homepagePlanCardLines = (plan: DashboardPlanOffer): string[] => [
  ...homepagePlanLines(plan),
  m['homepage.pricing.noDailyLimit'](),
  planPastLine(plan),
]

export const homepageEnterpriseLines = (): string[] => [
  m['homepage.pricing.enterpriseVolume']({ count: homepageLargestEmails() }),
  m['homepage.pricing.enterpriseMax']({ plan: DASHBOARD_PLANS[DASHBOARD_LARGEST_PLAN].name }),
  m['homepage.pricing.enterpriseTalk'](),
]

export const homepagePlanQuestions = (): HomepagePlanQuestions => {
  const free = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE]
  const starter = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.STARTER]
  const pro = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.PRO]
  const max = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.MAX]
  const { MONTH, YEAR } = DASHBOARD_BILLING_INTERVALS
  const monthly = (plan: DashboardPlanOffer, interval: DashboardBillingInterval): string =>
    homepageMoney(dashboardPlanMonthlyCents(plan, interval))

  return {
    free: {
      q: m['homepage.questions.freeQ'](),
      a: m['homepage.questions.freeA']({
        plan: free.name,
        emails: limitOf(free, DASHBOARD_LIMIT_IDS.TRANSACTIONAL),
        contacts: limitOf(free, DASHBOARD_LIMIT_IDS.CONTACTS),
        domains: domainsOf(free),
      }),
    },
    past: {
      q: m['homepage.pricing.pastQ'](),
      a: m['homepage.pricing.pastA']({
        free: free.name,
        limit: limitOf(free, DASHBOARD_LIMIT_IDS.TRANSACTIONAL),
        starter: starter.name,
        pro: pro.name,
        max: max.name,
        unit: unitText(),
        starterRate: rateOf(starter),
        proRate: rateOf(pro),
        maxRate: rateOf(max),
        share: Math.round(DASHBOARD_NOTICE_NEAR_SHARE * HOMEPAGE_PERCENT),
      }),
    },
    more: {
      q: m['homepage.pricing.moreQ']({ plan: max.name }),
      a: m['homepage.pricing.moreA']({
        plan: max.name,
        count: homepageLargestEmails(),
        rate: rateOf(max),
        unit: unitText(),
      }),
    },
    yearly: {
      q: m['homepage.pricing.yearlyQ'](),
      a: m['homepage.pricing.yearlyA']({
        months: new Intl.NumberFormat(getLocale(), HOMEPAGE_MONTHS_FORMAT).format(
          dashboardPlanMonthsFree(pro),
        ),
        starter: starter.name,
        pro: pro.name,
        max: max.name,
        starterYear: monthly(starter, YEAR),
        starterMonth: monthly(starter, MONTH),
        proYear: monthly(pro, YEAR),
        proMonth: monthly(pro, MONTH),
        maxYear: monthly(max, YEAR),
        maxMonth: monthly(max, MONTH),
      }),
    },
  }
}

export const homepagePricingQuestions = (): FaqEntry[] => {
  const plans = homepagePlanQuestions()

  return [
    plans.past,
    { q: m['homepage.pricing.switchQ'](), a: m['homepage.pricing.switchA']() },
    {
      q: m['homepage.pricing.cancelQ'](),
      a: m['homepage.pricing.cancelA']({ email: PRODUCT_SUPPORT_EMAIL }),
    },
    plans.more,
    { q: m['homepage.pricing.marketingQ'](), a: m['homepage.pricing.marketingA']() },
    { q: m['homepage.pricing.receivedQ'](), a: m['homepage.pricing.receivedA']() },
    plans.yearly,
    { q: m['homepage.pricing.payQ'](), a: m['homepage.pricing.payA']() },
    { q: m['homepage.pricing.hostQ'](), a: m['homepage.pricing.hostA']() },
    { q: m['homepage.pricing.monthQ'](), a: m['homepage.pricing.monthA']() },
  ]
}
