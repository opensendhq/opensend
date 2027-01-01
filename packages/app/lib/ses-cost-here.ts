import { homepageMoney } from '@/lib/homepage-pricing'
import {
  dashboardPlanCostCents,
  dashboardPlanFor,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'

const costOf = (sent: number, interval: DashboardBillingInterval): number => {
  const plan = dashboardPlanFor(sent, interval)
  return plan ? dashboardPlanCostCents(plan, interval, sent) : 0
}

export const sesCloudPrice = (sent: number): string =>
  m['site.tools.sesCostCalculator.hereCloudPrice']({
    price: homepageMoney(costOf(sent, DASHBOARD_BILLING_INTERVALS.MONTH)),
  })

export const sesCloudLine = (sent: number): string => {
  const plan = dashboardPlanFor(sent, DASHBOARD_BILLING_INTERVALS.MONTH)
  const name = plan?.name ?? ''
  return plan?.priceCents === 0
    ? m['site.tools.sesCostCalculator.hereCloudFreeLine']({ plan: name })
    : m['site.tools.sesCostCalculator.hereCloudLine']({
        plan: name,
        yearly: homepageMoney(costOf(sent, DASHBOARD_BILLING_INTERVALS.YEAR)),
      })
}
