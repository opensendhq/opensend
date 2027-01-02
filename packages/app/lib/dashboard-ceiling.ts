import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'
import { dashboardExtraCents, dashboardPlanOffer } from '@repo/api/constants/dashboard-plans'

export const dashboardCeilingRate = ({ plan }: DashboardApiWorkspace): number | null =>
  plan.interval && !plan.onHold ? (dashboardPlanOffer(plan.id)?.extraEmailCents ?? null) : null

export const dashboardCeilingOf = (workspace: DashboardApiWorkspace): number | null =>
  workspace.plan.owes || dashboardCeilingRate(workspace) === null ? null : workspace.extra.limit

export const dashboardCeilingReached = (workspace: DashboardApiWorkspace): boolean => {
  const ceiling = dashboardCeilingOf(workspace)
  return ceiling !== null && workspace.extra.emails >= ceiling
}

export const dashboardChargesExtras = (workspace: DashboardApiWorkspace): boolean =>
  workspace.plan.extraEmailCents !== null || dashboardCeilingOf(workspace) === 0

export const dashboardCeilingCents = (workspace: DashboardApiWorkspace, limit: number): number => {
  const rate = dashboardCeilingRate(workspace)
  const { emails, cents } = workspace.extra
  return Math.max(
    dashboardExtraCents(rate, limit),
    cents + dashboardExtraCents(rate, Math.max(0, limit - emails)),
  )
}
