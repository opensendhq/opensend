import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'

export function useDashboardMayWrite(): boolean {
  const role = useDashboardWorkspace().data?.viewer.role
  return role !== DASHBOARD_MEMBER_ROLES.VIEWER
}
