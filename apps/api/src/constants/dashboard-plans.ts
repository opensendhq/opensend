import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { DASHBOARD_SANDBOX_USAGE } from '#api/constants/dashboard-sandbox'
import { DASHBOARD_TEXT_USAGE } from '#api/constants/dashboard-text'
import {
  DASHBOARD_BYTES_PER_GIGABYTE,
  DASHBOARD_FREE_PLAN,
  DASHBOARD_UNPAID_PLAN,
} from '#api/constants/dashboard-defaults'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import type {
  DashboardPlan,
  DashboardPlanLimitsRead,
  DashboardPlanOffer,
  DashboardPlanPrices,
  DashboardPlanRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingLine,
  DashboardBillingOrderKeys,
} from '#api/types/interfaces/dashboard-billing'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '#api/types/types/dashboard-sets'

export const DASHBOARD_PLANS: Record<DashboardPlanId, DashboardPlanOffer> = {
  [DASHBOARD_PLAN_IDS.FREE]: {
    ...DASHBOARD_FREE_PLAN,
    id: DASHBOARD_PLAN_IDS.FREE,
    priceCents: 0,
    yearlyPriceCents: 0,
    extraEmailCents: null,
    aiPerDay: 20,
    aiStepsPerDay: 20,
  },
  [DASHBOARD_PLAN_IDS.STARTER]: {
    id: DASHBOARD_PLAN_IDS.STARTER,
    name: 'Starter',
    priceCents: 2_000,
    yearlyPriceCents: 18_000,
    extraEmailCents: 100,
    aiPerDay: 200,
    aiStepsPerDay: 500,
    limits: {
      [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 20_000,
      [DASHBOARD_LIMIT_IDS.MARKETING]: 20_000,
      [DASHBOARD_LIMIT_IDS.RECEIVED]: 20_000,
      [DASHBOARD_LIMIT_IDS.CONTACTS]: 50_000,
      [DASHBOARD_LIMIT_IDS.REQUESTS]: 1_000_000,
      [DASHBOARD_LIMIT_IDS.STORAGE]: 10 * DASHBOARD_BYTES_PER_GIGABYTE,
    },
  },
  [DASHBOARD_PLAN_IDS.PRO]: {
    id: DASHBOARD_PLAN_IDS.PRO,
    name: 'Pro',
    priceCents: 6_000,
    yearlyPriceCents: 48_000,
    extraEmailCents: 60,
    aiPerDay: 200,
    aiStepsPerDay: 500,
    limits: {
      [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 100_000,
      [DASHBOARD_LIMIT_IDS.MARKETING]: 100_000,
      [DASHBOARD_LIMIT_IDS.RECEIVED]: 100_000,
      [DASHBOARD_LIMIT_IDS.CONTACTS]: 200_000,
      [DASHBOARD_LIMIT_IDS.REQUESTS]: 1_000_000,
      [DASHBOARD_LIMIT_IDS.STORAGE]: 10 * DASHBOARD_BYTES_PER_GIGABYTE,
    },
  },
  [DASHBOARD_PLAN_IDS.MAX]: {
    id: DASHBOARD_PLAN_IDS.MAX,
    name: 'Max',
    priceCents: 20_000,
    yearlyPriceCents: 144_000,
    extraEmailCents: 40,
    aiPerDay: 200,
    aiStepsPerDay: 500,
    limits: {
      [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 500_000,
      [DASHBOARD_LIMIT_IDS.MARKETING]: 500_000,
      [DASHBOARD_LIMIT_IDS.RECEIVED]: 500_000,
      [DASHBOARD_LIMIT_IDS.REQUESTS]: 10_000_000,
      [DASHBOARD_LIMIT_IDS.STORAGE]: 100 * DASHBOARD_BYTES_PER_GIGABYTE,
    },
  },
}

export const DASHBOARD_PLAN_ORDER: DashboardPlanId[] = [
  DASHBOARD_PLAN_IDS.FREE,
  DASHBOARD_PLAN_IDS.STARTER,
  DASHBOARD_PLAN_IDS.PRO,
  DASHBOARD_PLAN_IDS.MAX,
]

export const DASHBOARD_FEATURED_INTERVAL: DashboardBillingInterval =
  DASHBOARD_BILLING_INTERVALS.YEAR

export const DASHBOARD_LARGEST_PLAN: DashboardPlanId = DASHBOARD_PLAN_IDS.MAX

export const DASHBOARD_FREE_AI_PER_DAY: number = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE].aiPerDay

export const DASHBOARD_MOST_AI_PER_DAY: number = DASHBOARD_PLANS[DASHBOARD_LARGEST_PLAN].aiPerDay

export const DASHBOARD_FREE_AI_STEPS_PER_DAY: number =
  DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE].aiStepsPerDay

export const DASHBOARD_MOST_AI_STEPS_PER_DAY: number =
  DASHBOARD_PLANS[DASHBOARD_LARGEST_PLAN].aiStepsPerDay

export const DASHBOARD_MONTHS_PER_YEAR: number = 12

export const DASHBOARD_SENDING_LIMITS: DashboardLimitId[] = [
  DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
  DASHBOARD_LIMIT_IDS.MARKETING,
]

export const DASHBOARD_LIMIT_LOOK_MS: number = 60 * 60 * 1000

export const DASHBOARD_EXTRA_EMAILS_UNIT: number = 1_000

export const DASHBOARD_EXTRA_USAGE: string = 'extra'

export const DASHBOARD_EXTRA_COST_USAGE: string = 'extraCost'

export const DASHBOARD_MONTHLY_USAGE: string[] = [
  DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
  DASHBOARD_LIMIT_IDS.MARKETING,
  DASHBOARD_LIMIT_IDS.RECEIVED,
  DASHBOARD_LIMIT_IDS.REQUESTS,
  DASHBOARD_SANDBOX_USAGE,
  DASHBOARD_TEXT_USAGE,
  DASHBOARD_EXTRA_USAGE,
  DASHBOARD_EXTRA_COST_USAGE,
]

export const DASHBOARD_BILLING_ORDER_KEYS: DashboardBillingOrderKeys = {
  ORDER_USER_ID: 'orderUserId',
  ORDER_MEMBER_ID: 'orderMemberId',
  ORDER_NAME: 'orderName',
}

export const DASHBOARD_BILLING_LOCALE: string = 'en'

export const DASHBOARD_BILLING_UNLIMITED: string = 'unlimited'

export const DASHBOARD_BILLING_LINES: DashboardBillingLine[] = [
  { label: 'Emails from your app', limitId: DASHBOARD_LIMIT_IDS.TRANSACTIONAL, unit: 'a month' },
  { label: 'Emails to your audiences', limitId: DASHBOARD_LIMIT_IDS.MARKETING, unit: 'a month' },
  { label: 'Emails received', limitId: DASHBOARD_LIMIT_IDS.RECEIVED, unit: 'a month' },
  { label: 'Contacts', limitId: DASHBOARD_LIMIT_IDS.CONTACTS },
  { label: 'Domains', limitId: DASHBOARD_LIMIT_IDS.DOMAINS },
  { label: 'Team members', limitId: DASHBOARD_LIMIT_IDS.MEMBERS },
  { label: 'API requests', limitId: DASHBOARD_LIMIT_IDS.REQUESTS, unit: 'a month' },
  {
    label: 'Storage',
    limitId: DASHBOARD_LIMIT_IDS.STORAGE,
    unit: 'GB',
    each: DASHBOARD_BYTES_PER_GIGABYTE,
  },
]

export const DASHBOARD_BILLING_INCLUDED: string =
  'Every feature is included: the dashboard, the API, inboxes, templates, broadcasts, audiences and automations.'

export const DASHBOARD_BILLING_STOPS: string =
  'Sending stops at the limit until the next month or a larger plan, and nothing is charged on top.'

export const DASHBOARD_BILLING_EXTRA_LABEL: string = 'Extra emails'

export const DASHBOARD_BILLING_LABEL_JOIN: string = ', '

export const DASHBOARD_BILLING_MONEY: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
}

const dashboardBillingCount = (count: number): string =>
  count.toLocaleString(DASHBOARD_BILLING_LOCALE)

const dashboardBillingMoney = (cents: number): string =>
  (cents / 100).toLocaleString(DASHBOARD_BILLING_LOCALE, DASHBOARD_BILLING_MONEY)

export const dashboardBillingExtra = (rate: number): string =>
  `Every ${dashboardBillingCount(DASHBOARD_EXTRA_EMAILS_UNIT)} emails you send past the limit cost ${dashboardBillingMoney(rate)}, counted email by email.`

export const dashboardBillingYearlyNote = ({
  extraEmailCents,
  limits,
}: DashboardPlanOffer): string => {
  const limit = limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL]
  return extraEmailCents === null || limit === undefined
    ? ''
    : `The plan holds ${dashboardBillingCount(limit)} emails of each kind a month. ${dashboardBillingExtra(extraEmailCents)} They are billed each month.`
}

export const DASHBOARD_BILLING_NONE: string = 'none'

export const DASHBOARD_BILLING_APPLY_FLAG: string = '--apply'

export const DASHBOARD_BILLING_PRICES_FLAG: string = '--prices'

export const DASHBOARD_BILLING_WEBHOOK_FLAG: string = '--webhook'

export const dashboardPlanOffer = (id: string): DashboardPlanOffer | null =>
  DASHBOARD_PLAN_ORDER.map((planId) => DASHBOARD_PLANS[planId]).find((plan) => plan.id === id) ??
  null

export const dashboardPlanWaits = ({
  held,
  owes,
  interval,
}: Pick<DashboardPlanRow, 'held' | 'owes' | 'interval'>): boolean =>
  Boolean(held) || (owes === true && Boolean(interval))

const dashboardPlanDaily = (
  planId: string,
  daily: (plan: DashboardPlanOffer) => number,
): number =>
  planId === DASHBOARD_UNPAID_PLAN.id
    ? 0
    : daily(dashboardPlanOffer(planId) ?? DASHBOARD_PLANS[DASHBOARD_LARGEST_PLAN])

export const dashboardPlanAiPerDay = (planId: string): number =>
  dashboardPlanDaily(planId, (plan) => plan.aiPerDay)

export const dashboardPlanAiStepsPerDay = (planId: string): number =>
  dashboardPlanDaily(planId, (plan) => plan.aiStepsPerDay)

export const DASHBOARD_SELF_HOSTED_PLAN_ID: string = 'self_hosted'

export const DASHBOARD_SELF_HOSTED_PLAN_NAME: string = 'Self-hosted'

export const DASHBOARD_PLAN_LIMIT_SEPARATOR: RegExp = /[\s,]+/

export const DASHBOARD_PLAN_LIMIT_ASSIGN: string = '='

export const DASHBOARD_PLAN_LIMIT_NUMBER: RegExp = /^\d{1,15}$/

export const dashboardPlanLimitsOf = (value: string | undefined): DashboardPlanLimitsRead => {
  const known: string[] = valuesOf(DASHBOARD_LIMIT_IDS)
  const limits: Record<string, number> = {}
  const unread: string[] = []
  for (const entry of (value ?? '').split(DASHBOARD_PLAN_LIMIT_SEPARATOR).filter(Boolean)) {
    const [id = '', amount = '', ...rest] = entry.split(DASHBOARD_PLAN_LIMIT_ASSIGN)
    const fits = rest.length === 0 && known.includes(id) && DASHBOARD_PLAN_LIMIT_NUMBER.test(amount)
    if (fits) limits[id] = Number(amount)
    else unread.push(entry)
  }
  return { limits, unread }
}

export const dashboardSelfHostedPlan = (limits: string | undefined): DashboardPlan => ({
  id: DASHBOARD_SELF_HOSTED_PLAN_ID,
  name: DASHBOARD_SELF_HOSTED_PLAN_NAME,
  limits: dashboardPlanLimitsOf(limits).limits,
})

export const dashboardPlanPriceCents = (
  plan: DashboardPlanPrices,
  interval: DashboardBillingInterval,
): number =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR ? plan.yearlyPriceCents : plan.priceCents

export const dashboardPlanMonthlyCents = (
  plan: DashboardPlanPrices,
  interval: DashboardBillingInterval,
): number =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? Math.round(plan.yearlyPriceCents / DASHBOARD_MONTHS_PER_YEAR)
    : plan.priceCents

export const dashboardPlanYearlySaving = (plan: DashboardPlanPrices): number => {
  const twelveMonths = plan.priceCents * DASHBOARD_MONTHS_PER_YEAR
  return twelveMonths === 0
    ? 0
    : Math.floor(((twelveMonths - plan.yearlyPriceCents) * 100) / twelveMonths)
}

export const dashboardMostYearlySaving = (): number =>
  Math.max(0, ...DASHBOARD_PLAN_ORDER.map((id) => dashboardPlanYearlySaving(DASHBOARD_PLANS[id])))

const dashboardPlanRoom = (plan: DashboardPlanOffer, limitId: DashboardLimitId): number =>
  plan.limits[limitId] ?? Number.POSITIVE_INFINITY

export const dashboardPlanEmails = (plan: DashboardPlanOffer): number =>
  dashboardPlanRoom(plan, DASHBOARD_LIMIT_IDS.TRANSACTIONAL)

export const dashboardExtraEmails = (
  plan: DashboardPlanOffer,
  emails: number,
  marketing: number = 0,
): number =>
  Math.max(0, emails - dashboardPlanEmails(plan)) +
  Math.max(0, marketing - dashboardPlanRoom(plan, DASHBOARD_LIMIT_IDS.MARKETING))

export const dashboardExtraCents = (rate: number | null, extraEmails: number): number =>
  Math.round(((rate ?? 0) * extraEmails) / DASHBOARD_EXTRA_EMAILS_UNIT)

export const dashboardExtraCostCents = (cost: number): number =>
  Math.max(0, Math.round(cost / DASHBOARD_EXTRA_EMAILS_UNIT))

export const dashboardPlanSends = (
  plan: DashboardPlanOffer,
  emails: number,
  marketing: number = 0,
): boolean =>
  plan.extraEmailCents !== null || dashboardExtraEmails(plan, emails, marketing) === 0

export const dashboardPlanCostCents = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
  emails: number,
  marketing: number = 0,
): number =>
  dashboardPlanMonthlyCents(plan, interval) +
  dashboardExtraCents(plan.extraEmailCents, dashboardExtraEmails(plan, emails, marketing))

export const dashboardPlanFor = (
  emails: number,
  interval: DashboardBillingInterval = DASHBOARD_BILLING_INTERVALS.MONTH,
  marketing: number = 0,
): DashboardPlanOffer | null => {
  const [cheapest] = DASHBOARD_PLAN_ORDER.toReversed()
    .map((id) => DASHBOARD_PLANS[id])
    .filter((plan) => dashboardPlanSends(plan, emails, marketing))
    .toSorted(
      (first, second) =>
        dashboardPlanCostCents(first, interval, emails, marketing) -
        dashboardPlanCostCents(second, interval, emails, marketing),
    )
  return cheapest ?? null
}

export const dashboardPlanAbove = (
  planId: string,
  limitId: DashboardLimitId,
): DashboardPlanOffer | null => {
  const plan = dashboardPlanOffer(planId)
  if (!plan) return null
  return (
    DASHBOARD_PLAN_ORDER.slice(DASHBOARD_PLAN_ORDER.indexOf(plan.id) + 1)
      .map((id) => DASHBOARD_PLANS[id])
      .find((offer) => dashboardPlanRoom(offer, limitId) > dashboardPlanRoom(plan, limitId)) ?? null
  )
}

export const DASHBOARD_BILLING_PLAN_PARAM: string = 'plan'

export const DASHBOARD_BILLING_INTERVAL_PARAM: string = 'interval'

export const DASHBOARD_BILLING_BOUGHT_PARAM: string = 'bought'

export const DASHBOARD_BILLING_CENTS_OFF: number = 2

export const DASHBOARD_PLAN_MOVE_CLAIM: string = 'plan_move'

export const DASHBOARD_PLAN_MOVE_LEASE_MS: number = 120_000

export const DASHBOARD_PLAN_MOVE_PAUSES_MS: number[] = [500, 1_000, 2_000]

export const DASHBOARD_BILLING_TURN: string = 'plan_turn'

export const DASHBOARD_BILLING_TURN_PAUSES_MS: number[] = [250, 500, 1_000, 2_000, 3_000]

export const DASHBOARD_BILLING_INVOICE_LIMIT: number = 50

export const DASHBOARD_BILLING_MAX_BYTES: number = 1_048_576

export const DASHBOARD_BILLING_RENEWAL_SLACK_MS: number = 86_400_000
