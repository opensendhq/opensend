import {
  DASHBOARD_PLAN_GATE_DESCRIPTION,
  DASHBOARD_PLAN_GATE_HOLD_MEMBER,
  DASHBOARD_PLAN_GATE_MEMBER,
  DASHBOARD_PLAN_GATE_OWES_DESCRIPTION,
  dashboardPlanGateHoldDescription,
  dashboardPlanGateHoldTitle,
  dashboardPlanGateOwesTitle,
  dashboardPlanGateTitle,
} from '@/constants/dashboard-workspace-copy'
import { dashboardManages } from '@/lib/dashboard-plan-state'
import type { DashboardPlanGateWords } from '@/types/interfaces/dashboard-workspace'
import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'
import { DASHBOARD_ACTOR_KINDS, DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'

export const planGateOwner = ({ viewer }: DashboardApiWorkspace): boolean =>
  viewer.kind === DASHBOARD_ACTOR_KINDS.SESSION && viewer.role === DASHBOARD_MEMBER_ROLES.OWNER

export const planGateWordsOf = (workspace: DashboardApiWorkspace): DashboardPlanGateWords => {
  const { name, plan } = workspace
  if (plan.onHold) {
    return {
      title: dashboardPlanGateHoldTitle(name),
      description: dashboardManages(workspace)
        ? dashboardPlanGateHoldDescription(plan.onHold.name)
        : DASHBOARD_PLAN_GATE_HOLD_MEMBER(),
    }
  }
  if (!planGateOwner(workspace)) {
    return { title: dashboardPlanGateTitle(name), description: DASHBOARD_PLAN_GATE_MEMBER() }
  }
  if (plan.owes) {
    return {
      title: dashboardPlanGateOwesTitle(name),
      description: DASHBOARD_PLAN_GATE_OWES_DESCRIPTION(),
    }
  }
  return { title: dashboardPlanGateTitle(name), description: DASHBOARD_PLAN_GATE_DESCRIPTION() }
}
