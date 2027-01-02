import {
  DASHBOARD_CENTS_PER_DOLLAR,
  DASHBOARD_LIMIT_LABELS,
  DASHBOARD_PLAN_SUMMARY_IDS,
  DASHBOARD_UNLIMITED_WORD,
} from '@/constants/dashboard-live'
import { dashboardSettingsMoney } from '@/constants/dashboard-money'
import { dashboardSettingsCount } from '@/constants/dashboard-settings'
import { dashboardLimitValue } from '@/lib/dashboard-format'
import type { DashboardApiPlan } from '@/types/types/dashboard-api'
import {
  DASHBOARD_EXTRA_EMAILS_UNIT,
  dashboardExtraCents,
  dashboardPlanMonthlyCents,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'

export const dashboardCentsText = (cents: number): string =>
  dashboardSettingsMoney(cents / DASHBOARD_CENTS_PER_DOLLAR)

export const dashboardPriceText = (cents: number, interval: DashboardBillingInterval): string =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? m['dashboard.usage.aYear']({ price: dashboardCentsText(cents) })
    : m['dashboard.usage.aMonth']({ price: dashboardCentsText(cents) })

export const dashboardRateText = (rate: number): string =>
  m['dashboard.usage.extraRate']({
    price: dashboardCentsText(rate),
    unit: dashboardSettingsCount(DASHBOARD_EXTRA_EMAILS_UNIT),
  })

export const dashboardExtraCostText = (rate: number, count: number): string => {
  const cents = dashboardExtraCents(rate, count)
  return cents === 0 && count > 0
    ? m['dashboard.usage.lessThan']({ amount: dashboardCentsText(1) })
    : dashboardCentsText(cents)
}

export const planSoldBy = (plan: DashboardApiPlan, interval: DashboardBillingInterval): boolean =>
  interval === DASHBOARD_BILLING_INTERVALS.YEAR ? plan.soldYearly : plan.sold

export const planPriceOf = (plan: DashboardApiPlan, interval: DashboardBillingInterval): string =>
  m['dashboard.usage.aMonth']({
    price: dashboardCentsText(dashboardPlanMonthlyCents(plan, interval)),
  })

export const planPaidOf = (
  plan: DashboardApiPlan,
  interval: DashboardBillingInterval,
): string | null =>
  plan.priceCents > 0 && interval === DASHBOARD_BILLING_INTERVALS.YEAR
    ? m['dashboard.usage.paidYearly']()
    : null

export const planSummaryOf = (plan: DashboardApiPlan): string => {
  const summary = DASHBOARD_PLAN_SUMMARY_IDS.map((id) => {
    const limit = plan.limits[id]
    const label = DASHBOARD_LIMIT_LABELS[id]?.()?.toLowerCase() ?? id
    return `${limit === undefined ? DASHBOARD_UNLIMITED_WORD() : dashboardLimitValue(id, limit)} ${label}`
  }).join(', ')
  return plan.extraEmailCents === null
    ? summary
    : m['dashboard.usage.summaryRate']({ summary, rate: dashboardRateText(plan.extraEmailCents) })
}
