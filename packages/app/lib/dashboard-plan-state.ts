import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'
import { DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'

export const dashboardManages = ({ viewer }: DashboardApiWorkspace): boolean =>
  viewer.role === DASHBOARD_MEMBER_ROLES.OWNER || viewer.role === DASHBOARD_MEMBER_ROLES.ADMIN

export const dashboardPlanAwaits = ({ plan }: DashboardApiWorkspace): boolean =>
  Boolean(plan.onHold) || (plan.owes && plan.interval !== null)
