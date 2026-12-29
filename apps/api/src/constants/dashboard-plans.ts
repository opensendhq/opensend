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
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingLine,
  DashboardBillingOrderKeys,
  DashboardBillingHookProblems,
  DashboardBillingPortalProblems,
  DashboardBillingProductEnv,
  DashboardBillingServers,
} from '#api/types/interfaces/dashboard-billing'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardPolarVisibility } from '#api/types/types/dashboard-billing'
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
    aiPerDay: 20,
    aiStepsPerDay: 20,
  },
  [DASHBOARD_PLAN_IDS.STARTER]: {
    id: DASHBOARD_PLAN_IDS.STARTER,
    name: 'Starter',
    priceCents: 2_000,
    yearlyPriceCents: 20_000,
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
    yearlyPriceCents: 60_000,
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
    yearlyPriceCents: 200_000,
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

export const DASHBOARD_FEATURED_PLAN: DashboardPlanId = DASHBOARD_PLAN_IDS.PRO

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

export const DASHBOARD_MONTHLY_USAGE: string[] = [
  DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
  DASHBOARD_LIMIT_IDS.MARKETING,
  DASHBOARD_LIMIT_IDS.RECEIVED,
  DASHBOARD_LIMIT_IDS.REQUESTS,
  DASHBOARD_SANDBOX_USAGE,
  DASHBOARD_TEXT_USAGE,
]

export const DASHBOARD_BILLING_ORDER_KEYS: DashboardBillingOrderKeys = {
  ORDER_USER_ID: 'orderUserId',
  ORDER_MEMBER_ID: 'orderMemberId',
  ORDER_NAME: 'orderName',
}

export const DASHBOARD_BILLING_PRODUCTS: DashboardBillingProductEnv[] = [
  {
    planId: DASHBOARD_PLAN_IDS.STARTER,
    interval: DASHBOARD_BILLING_INTERVALS.MONTH,
    env: 'POLAR_STARTER_PRODUCT_ID',
  },
  {
    planId: DASHBOARD_PLAN_IDS.STARTER,
    interval: DASHBOARD_BILLING_INTERVALS.YEAR,
    env: 'POLAR_STARTER_YEARLY_PRODUCT_ID',
  },
  {
    planId: DASHBOARD_PLAN_IDS.PRO,
    interval: DASHBOARD_BILLING_INTERVALS.MONTH,
    env: 'POLAR_PRO_PRODUCT_ID',
  },
  {
    planId: DASHBOARD_PLAN_IDS.PRO,
    interval: DASHBOARD_BILLING_INTERVALS.YEAR,
    env: 'POLAR_PRO_YEARLY_PRODUCT_ID',
  },
  {
    planId: DASHBOARD_PLAN_IDS.MAX,
    interval: DASHBOARD_BILLING_INTERVALS.MONTH,
    env: 'POLAR_BUSINESS_PRODUCT_ID',
  },
  {
    planId: DASHBOARD_PLAN_IDS.MAX,
    interval: DASHBOARD_BILLING_INTERVALS.YEAR,
    env: 'POLAR_BUSINESS_YEARLY_PRODUCT_ID',
  },
]

export const DASHBOARD_BILLING_YEARLY_SUFFIX: string = ', yearly'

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

export const DASHBOARD_BILLING_PAID: Record<DashboardBillingInterval, string> = {
  [DASHBOARD_BILLING_INTERVALS.MONTH]: 'One price a month.',
  [DASHBOARD_BILLING_INTERVALS.YEAR]: 'One price a year, the price of ten months.',
}

export const DASHBOARD_BILLING_NONE: string = 'none'

export const DASHBOARD_BILLING_METERED: string = 'a metered price'

export const DASHBOARD_BILLING_FLAT: string = 'nothing'

export const DASHBOARD_BILLING_PUBLIC: DashboardPolarVisibility = 'public'

export const DASHBOARD_BILLING_PRORATION: string = 'auto'

export const DASHBOARD_BILLING_PORTAL_PROBLEMS: DashboardBillingPortalProblems = {
  CLOSED:
    'a customer cannot change plan on the billing page, which is where a workspace that pays does it',
  SEVERAL: 'a customer may hold several subscriptions, and so pay for two plans at once',
  PRORATION:
    'a larger plan has to be charged when it is taken and a smaller one has to wait for the renewal ("Prorate upgrades, schedule downgrades")',
  USAGE: 'the billing page shows a page for metered usage, and no plan has any',
}

export const DASHBOARD_BILLING_HOOK_PROBLEMS: DashboardBillingHookProblems = {
  MISSING: 'no webhook tells us what happens to a subscription, so a payment would start no plan',
  OFF: 'the webhook is switched off, so a payment starts no plan',
  VERSION: 'the webhook writes another version of the API than the one we read',
  EVENTS: 'the webhook leaves out an event we read',
  REFUSED: 'the last message of the webhook was not taken by our API',
}

export const DASHBOARD_BILLING_APPLY_FLAG: string = '--apply'

export const DASHBOARD_BILLING_PRICES_FLAG: string = '--prices'

export const dashboardPlanOffer = (id: string): DashboardPlanOffer | null =>
  DASHBOARD_PLAN_ORDER.map((planId) => DASHBOARD_PLANS[planId]).find((plan) => plan.id === id) ??
  null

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

export const dashboardPlanMonthsFree = (plan: DashboardPlanPrices): number =>
  plan.priceCents === 0 ? 0 : DASHBOARD_MONTHS_PER_YEAR - plan.yearlyPriceCents / plan.priceCents

const dashboardPlanRoom = (plan: DashboardPlanOffer, limitId: DashboardLimitId): number =>
  plan.limits[limitId] ?? Number.POSITIVE_INFINITY

export const dashboardPlanEmails = (plan: DashboardPlanOffer): number =>
  dashboardPlanRoom(plan, DASHBOARD_LIMIT_IDS.TRANSACTIONAL)

export const dashboardPlanSends = (plan: DashboardPlanOffer, emails: number): boolean =>
  emails <= dashboardPlanEmails(plan)

export const dashboardPlanFor = (emails: number): DashboardPlanOffer | null =>
  DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id]).find((plan) =>
    dashboardPlanSends(plan, emails),
  ) ?? null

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

export const DASHBOARD_BILLING_TIMEOUT_MS: number = 15_000

export const DASHBOARD_BILLING_SERVERS: DashboardBillingServers = {
  PRODUCTION: 'production',
  SANDBOX: 'sandbox',
}

export const DASHBOARD_BILLING_INVOICE_LIMIT: number = 50

export const DASHBOARD_BILLING_ID_HEADER: string = 'webhook-id'

export const DASHBOARD_BILLING_TIME_HEADER: string = 'webhook-timestamp'

export const DASHBOARD_BILLING_SIGNATURE_HEADER: string = 'webhook-signature'

export const DASHBOARD_BILLING_SIGNATURE_VERSION: string = 'v1'

export const DASHBOARD_BILLING_TOLERANCE_S: number = 300

export const DASHBOARD_BILLING_MAX_BYTES: number = 1_048_576

export const DASHBOARD_BILLING_EVENT_PREFIX: string = 'subscription.'

export const DASHBOARD_BILLING_LIVE_STATUSES: readonly string[] = ['active', 'trialing']

export const DASHBOARD_BILLING_PENDING_STATUSES: readonly string[] = ['incomplete', 'incomplete_expired']

export const DASHBOARD_BILLING_ENDED_STATUSES: readonly string[] = ['canceled', 'unpaid']

export const DASHBOARD_BILLING_ENDED_EVENT: string = 'subscription.revoked'

export const DASHBOARD_BILLING_CANCELED_EVENT: string = 'subscription.canceled'

export const DASHBOARD_BILLING_UNCANCELED_EVENT: string = 'subscription.uncanceled'

export const DASHBOARD_BILLING_UPDATED_EVENT: string = 'subscription.updated'

export const DASHBOARD_BILLING_HEARD: string[] = [
  DASHBOARD_BILLING_UPDATED_EVENT,
  DASHBOARD_BILLING_CANCELED_EVENT,
  DASHBOARD_BILLING_UNCANCELED_EVENT,
  DASHBOARD_BILLING_ENDED_EVENT,
]

export const DASHBOARD_BILLING_OVERDUE_STATUS: string = 'past_due'

export const DASHBOARD_BILLING_MISSING_STATUS: number = 404

export const DASHBOARD_BILLING_RENEWAL_SLACK_MS: number = 86_400_000

export const DASHBOARD_BILLING_SIGN: HmacImportParams = { name: 'HMAC', hash: 'SHA-256' }

export const DASHBOARD_BILLING_SIGN_USES: KeyUsage[] = ['sign']

export const DASHBOARD_BILLING_MS_PER_SECOND: number = 1000
