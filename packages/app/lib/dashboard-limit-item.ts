import type { PlanUsageItem } from '@repo/ui/types/interfaces/plan-usage'
import type { DashboardApiLimit, DashboardApiWorkspace } from '@/types/types/dashboard-api'
import { DASHBOARD_LIMIT_LABELS } from '@/constants/dashboard-live'
import { dashboardLimitValue } from '@/lib/dashboard-format'
import { DASHBOARD_SENDING_LIMITS } from '@repo/api/constants/dashboard-plans'

export const limitGoesOn = (id: string, { plan }: DashboardApiWorkspace): boolean =>
  plan.extraEmailCents !== null && DASHBOARD_SENDING_LIMITS.some((limitId) => limitId === id)

export const limitItemOf = (
  limit: DashboardApiLimit,
  workspace: DashboardApiWorkspace,
): PlanUsageItem => ({
  id: limit.id,
  label: DASHBOARD_LIMIT_LABELS[limit.id]?.() ?? limit.id,
  used: limit.used,
  limit: limit.limit,
  goesOn: limitGoesOn(limit.id, workspace),
  format: (value) => dashboardLimitValue(limit.id, value),
})
