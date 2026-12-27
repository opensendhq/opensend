import type { DashboardOpeningPlan } from '@/types/interfaces/dashboard-openings'
import { DASHBOARD_OPENING_START } from '@/constants/dashboard-opening-start'

export const dashboardOpeningScriptOf = (plan: DashboardOpeningPlan): string => {
  const given = JSON.stringify(plan).replaceAll('<', '\\u003c')
  return `try{${DASHBOARD_OPENING_START};dashboardOpening.open(${given})}catch(e){}`
}
