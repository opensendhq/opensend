import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { DASHBOARD_SANDBOX_USAGE } from '#api/constants/dashboard-sandbox'
import {
  DASHBOARD_BYTES_PER_GIGABYTE,
  DASHBOARD_STARTER_PLAN,
} from '#api/constants/dashboard-defaults'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import type {
  DashboardPlanLimitsRead,
  DashboardPlanOffer,
  DashboardStarterPlan,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingOrderKeys,
  DashboardBillingProductEnv,
  DashboardBillingServers,
} from '#api/types/interfaces/dashboard-billing'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '#api/types/types/dashboard-sets'

export const DASHBOARD_PLANS: Record<DashboardPlanId, DashboardPlanOffer> = {
  [DASHBOARD_PLAN_IDS.FREE]: {
    ...DASHBOARD_STARTER_PLAN,
    id: DASHBOARD_PLAN_IDS.FREE,
    priceCents: 0,
    yearlyPriceCents: 0,
    extraEmailCents: null,
  },
  [DASHBOARD_PLAN_IDS.PRO]: {
    id: DASHBOARD_PLAN_IDS.PRO,
    name: 'Pro',
    priceCents: 1_000,
    yearlyPriceCents: 10_000,
    extraEmailCents: 60,
    limits: {
      [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 10_000,
      [DASHBOARD_LIMIT_IDS.MARKETING]: 10_000,
      [DASHBOARD_LIMIT_IDS.RECEIVED]: 10_000,
      [DASHBOARD_LIMIT_IDS.CONTACTS]: 20_000,
      [DASHBOARD_LIMIT_IDS.DOMAINS]: 50,
      [DASHBOARD_LIMIT_IDS.MEMBERS]: 5,
      [DASHBOARD_LIMIT_IDS.REQUESTS]: 1_000_000,
      [DASHBOARD_LIMIT_IDS.STORAGE]: 10 * DASHBOARD_BYTES_PER_GIGABYTE,
    },
  },
  [DASHBOARD_PLAN_IDS.MAX]: {
    id: DASHBOARD_PLAN_IDS.MAX,
    name: 'Max',
    priceCents: 3_000,
    yearlyPriceCents: 30_000,
    extraEmailCents: 40,
    limits: {
      [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 50_000,
      [DASHBOARD_LIMIT_IDS.MARKETING]: 50_000,
      [DASHBOARD_LIMIT_IDS.RECEIVED]: 50_000,
      [DASHBOARD_LIMIT_IDS.REQUESTS]: 10_000_000,
      [DASHBOARD_LIMIT_IDS.STORAGE]: 100 * DASHBOARD_BYTES_PER_GIGABYTE,
    },
  },
}

export const DASHBOARD_PLAN_ORDER: DashboardPlanId[] = [
  DASHBOARD_PLAN_IDS.FREE,
  DASHBOARD_PLAN_IDS.PRO,
  DASHBOARD_PLAN_IDS.MAX,
]

export const DASHBOARD_FEATURED_PLAN: DashboardPlanId = DASHBOARD_PLAN_IDS.PRO

export const DASHBOARD_EXTRA_EMAILS_UNIT: number = 1_000

export const DASHBOARD_MONTHS_PER_YEAR: number = 12

export const DASHBOARD_SENDING_LIMITS: DashboardLimitId[] = [
  DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
  DASHBOARD_LIMIT_IDS.MARKETING,
]

export const DASHBOARD_EXTRA_USAGE: string = 'extra'

export const DASHBOARD_MONTHLY_USAGE: string[] = [
  DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
  DASHBOARD_LIMIT_IDS.MARKETING,
  DASHBOARD_LIMIT_IDS.RECEIVED,
  DASHBOARD_LIMIT_IDS.REQUESTS,
  DASHBOARD_EXTRA_USAGE,
  DASHBOARD_SANDBOX_USAGE,
]

export const DASHBOARD_USAGE_REPORTS_PER_TICK: number = 500

export const DASHBOARD_USAGE_REPORTS_PER_CALL: number = 100

export const DASHBOARD_USAGE_LEASE_MS: number = 300_000

export const DASHBOARD_BILLING_EXTRA_EVENT: string = 'extra_emails'

export const DASHBOARD_BILLING_EXTRA_PROPERTY: string = 'emails'

export const DASHBOARD_BILLING_ORDER_KEYS: DashboardBillingOrderKeys = {
  ORDER_USER_ID: 'orderUserId',
  ORDER_MEMBER_ID: 'orderMemberId',
  ORDER_NAME: 'orderName',
}

export const dashboardUsageReportId = (id: string): string => `use_${id}`

export const DASHBOARD_BILLING_PRODUCTS: DashboardBillingProductEnv[] = [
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

export const DASHBOARD_BILLING_METER_NAME: string = 'Extra emails'

export const DASHBOARD_BILLING_NAME_FIELD: string = 'name'

export const DASHBOARD_BILLING_YEARLY_SUFFIX: string = ', yearly'

export const DASHBOARD_BILLING_APPLY_FLAG: string = '--apply'

export const DASHBOARD_BILLING_PRICES_FLAG: string = '--prices'

export const DASHBOARD_BILLING_METERS_PAGE: number = 100

export const DASHBOARD_BILLING_UNIT_DIGITS: number = 6

export const DASHBOARD_BILLING_TRAILING_ZEROS: RegExp = /\.?0+$/

export const dashboardPlanOffer = (id: string): DashboardPlanOffer | null =>
  DASHBOARD_PLAN_ORDER.map((planId) => DASHBOARD_PLANS[planId]).find((plan) => plan.id === id) ??
  null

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

export const dashboardSelfHostedPlan = (limits: string | undefined): DashboardStarterPlan => ({
  id: DASHBOARD_SELF_HOSTED_PLAN_ID,
  name: DASHBOARD_SELF_HOSTED_PLAN_NAME,
  limits: dashboardPlanLimitsOf(limits).limits,
})

export const dashboardPlanPriceCents = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
): number =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR ? plan.yearlyPriceCents : plan.priceCents

export const dashboardPlanMonthlyCents = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
): number =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? Math.round(plan.yearlyPriceCents / DASHBOARD_MONTHS_PER_YEAR)
    : plan.priceCents

export const dashboardPlanMonthsFree = (plan: DashboardPlanOffer): number =>
  plan.priceCents === 0 ? 0 : DASHBOARD_MONTHS_PER_YEAR - plan.yearlyPriceCents / plan.priceCents

export const dashboardExtraEmailsOf = (plan: DashboardPlanOffer, emails: number): number =>
  Math.max(0, emails - (plan.limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL] ?? 0))

export const dashboardExtraCents = (plan: DashboardPlanOffer, extraEmails: number): number =>
  plan.extraEmailCents === null
    ? 0
    : Math.ceil((extraEmails * plan.extraEmailCents) / DASHBOARD_EXTRA_EMAILS_UNIT)

export const dashboardPlanSends = (plan: DashboardPlanOffer, emails: number): boolean =>
  plan.extraEmailCents !== null || dashboardExtraEmailsOf(plan, emails) === 0

export const dashboardPlanCostCents = (
  plan: DashboardPlanOffer,
  interval: DashboardBillingInterval,
  emails: number,
): number =>
  dashboardPlanMonthlyCents(plan, interval) +
  dashboardExtraCents(plan, dashboardExtraEmailsOf(plan, emails))

export const dashboardPlanFor = (
  interval: DashboardBillingInterval,
  emails: number,
): DashboardPlanOffer => {
  const able = DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id]).filter((plan) =>
    dashboardPlanSends(plan, emails),
  )
  return able.reduce(
    (best, plan) =>
      dashboardPlanCostCents(plan, interval, emails) < dashboardPlanCostCents(best, interval, emails)
        ? plan
        : best,
    able[0] ?? DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.MAX],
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

export const DASHBOARD_BILLING_OVERDUE_STATUS: string = 'past_due'

export const DASHBOARD_BILLING_RENEWAL_SLACK_MS: number = 86_400_000

export const DASHBOARD_BILLING_SIGN: HmacImportParams = { name: 'HMAC', hash: 'SHA-256' }

export const DASHBOARD_BILLING_SIGN_USES: KeyUsage[] = ['sign']

export const DASHBOARD_BILLING_MS_PER_SECOND: number = 1000
