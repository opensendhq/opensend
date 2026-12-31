import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import type { DashboardPlanId } from '#api/types/types/dashboard-sets'

export const whileItStops = async (planId: DashboardPlanId, work: () => Promise<void>): Promise<void> => {
  const held = DASHBOARD_PLANS[planId].extraEmailCents
  DASHBOARD_PLANS[planId].extraEmailCents = null
  try {
    await work()
  } finally {
    DASHBOARD_PLANS[planId].extraEmailCents = held
  }
}
