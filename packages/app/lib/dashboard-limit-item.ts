import type { PlanUsageItem } from '@repo/ui/types/interfaces/plan-usage'
import type { DashboardApiLimit } from '@/types/types/dashboard-api'
import { DASHBOARD_LIMIT_LABELS } from '@/constants/dashboard-live'
import { dashboardLimitValue } from '@/lib/dashboard-format'

export const limitItemOf = (limit: DashboardApiLimit): PlanUsageItem => ({
  id: limit.id,
  label: DASHBOARD_LIMIT_LABELS[limit.id]?.() ?? limit.id,
  used: limit.used,
  limit: limit.limit,
  format: (value) => dashboardLimitValue(limit.id, value),
})
