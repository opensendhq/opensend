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
  DASHBOARD_FEATURED_PLAN,
  DASHBOARD_LARGEST_PLAN,
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardPlanAbove,
  dashboardPlanEmails,
  dashboardPlanFor,
  dashboardPlanMonthlyCents,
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

export const homepagePlanCaption = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
): string => {
  if (interval !== DASHBOARD_BILLING_INTERVALS.YEAR) return m['homepage.pricing.cloudLine']()
  return plan.yearlyPriceCents === 0
    ? m['homepage.pricing.yearLine']()
    : m['homepage.pricing.yearMonthly']({
        price: homepageMoney(dashboardPlanMonthlyCents(plan, interval)),
      })
}

export const homepagePlanEstimate = (plan: DashboardPlanOffer, emails: number): string =>
  dashboardPlanSends(plan, emails)
    ? m['homepage.pricing.estimateCovers']({ count: homepageCount(emails) })
    : m['homepage.pricing.estimateStops']({
        limit: limitOf(plan, DASHBOARD_LIMIT_IDS.TRANSACTIONAL),
      })

export const homepageLargestEmails = (): string =>
  homepageCount(dashboardPlanEmails(DASHBOARD_PLANS[DASHBOARD_LARGEST_PLAN]))

export const homepageFitLine = (interval: DashboardBillingInterval, emails: number): string => {
  const plan = dashboardPlanFor(emails)
  return plan
    ? m['homepage.pricing.fitLine']({
        plan: plan.name,
        price: homepageMoney(dashboardPlanMonthlyCents(plan, interval)),
      })
    : m['homepage.pricing.fitEnterprise']()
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

const roomierOf = (plan: DashboardPlanOffer): string => {
  const next = dashboardPlanAbove(plan.id, DASHBOARD_LIMIT_IDS.TRANSACTIONAL)
  return next
    ? m['homepage.pricing.moreSwitch']({ plan: next.name })
    : m['homepage.pricing.enterpriseAction']()
}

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
  [m['homepage.pricing.rowPast'](), ...offers().map(() => m['homepage.pricing.pastStops']())],
  [m['homepage.pricing.rowMore'](), ...offers().map(roomierOf)],
]

export const homepagePlanCardLines = (plan: DashboardPlanOffer): string[] => [
  ...homepagePlanLines(plan),
  m['homepage.pricing.noDailyLimit'](),
  m['homepage.pricing.stopsLine'](),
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
  const year = DASHBOARD_BILLING_INTERVALS.YEAR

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
        share: Math.round(DASHBOARD_NOTICE_NEAR_SHARE * HOMEPAGE_PERCENT),
      }),
    },
    more: {
      q: m['homepage.pricing.moreQ']({ plan: max.name }),
      a: m['homepage.pricing.moreA']({ count: homepageLargestEmails() }),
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
        starterYear: homepageMoney(dashboardPlanPriceCents(starter, year)),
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
    { q: m['homepage.pricing.switchQ'](), a: m['homepage.pricing.switchA']() },
    plans.more,
    { q: m['homepage.pricing.marketingQ'](), a: m['homepage.pricing.marketingA']() },
    { q: m['homepage.pricing.receivedQ'](), a: m['homepage.pricing.receivedA']() },
    plans.yearly,
    { q: m['homepage.pricing.payQ'](), a: m['homepage.pricing.payA']() },
    { q: m['homepage.pricing.hostQ'](), a: m['homepage.pricing.hostA']() },
    { q: m['homepage.pricing.monthQ'](), a: m['homepage.pricing.monthA']() },
  ]
}
