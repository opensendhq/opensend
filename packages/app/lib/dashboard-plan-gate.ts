import {
  DASHBOARD_PLAN_GATE_DESCRIPTION,
  DASHBOARD_PLAN_GATE_OWES_DESCRIPTION,
  dashboardPlanGateHoldDescription,
  dashboardPlanGateHoldTitle,
  dashboardPlanGateOwesTitle,
  dashboardPlanGateTitle,
} from '@/constants/dashboard-workspace-copy'
import type { DashboardPlanGateWords } from '@/types/interfaces/dashboard-workspace'
import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'

export const planGateWordsOf = ({ name, plan }: DashboardApiWorkspace): DashboardPlanGateWords => {
  if (plan.onHold) {
    return {
      title: dashboardPlanGateHoldTitle(name),
      description: dashboardPlanGateHoldDescription(plan.onHold.name),
    }
  }
  if (plan.owes) {
    return {
      title: dashboardPlanGateOwesTitle(name),
      description: DASHBOARD_PLAN_GATE_OWES_DESCRIPTION(),
    }
  }
  return { title: dashboardPlanGateTitle(name), description: DASHBOARD_PLAN_GATE_DESCRIPTION() }
}
