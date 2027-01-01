import { useDashboardParams } from '@/hooks/use-dashboard-params'
import type { DashboardPlanChoiceState } from '@/types/interfaces/dashboard-billing'
import {
  DASHBOARD_BILLING_INTERVAL_PARAM,
  DASHBOARD_BILLING_PLAN_PARAM,
  DASHBOARD_FEATURED_INTERVAL,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { useMemo } from 'react'

export function useDashboardPlanChoice(
  paidBy: DashboardBillingInterval | null | undefined,
): DashboardPlanChoiceState {
  const { params, change } = useDashboardParams()
  const usual = paidBy ?? DASHBOARD_FEATURED_INTERVAL
  const asked = params.get(DASHBOARD_BILLING_INTERVAL_PARAM)
  const wanted = params.get(DASHBOARD_BILLING_PLAN_PARAM)
  const interval = valuesOf(DASHBOARD_BILLING_INTERVALS).find((one) => one === asked) ?? usual
  const planId = valuesOf(DASHBOARD_PLAN_IDS).find((id) => id === wanted)
  const choice = useMemo(() => (planId ? { planId, interval } : null), [planId, interval])
  const written = (next: DashboardBillingInterval): string => (next === usual ? '' : next)

  return {
    choice,
    interval,
    onInterval: (next) => change({ [DASHBOARD_BILLING_INTERVAL_PARAM]: written(next) }),
    onChoose: (next) =>
      change({
        [DASHBOARD_BILLING_PLAN_PARAM]: next.planId,
        [DASHBOARD_BILLING_INTERVAL_PARAM]: written(next.interval),
      }),
    onClose: () => change({ [DASHBOARD_BILLING_PLAN_PARAM]: '' }),
    onDone: () =>
      change({ [DASHBOARD_BILLING_PLAN_PARAM]: '', [DASHBOARD_BILLING_INTERVAL_PARAM]: '' }),
  }
}
