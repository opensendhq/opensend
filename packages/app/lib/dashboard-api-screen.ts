import { DASHBOARD_API_SECTIONS } from '@/constants/dashboard-api-sections'
import type { DashboardScreenEntry } from '@/types/interfaces/dashboard'
import type { DashboardScreen } from '@/types/types/dashboard'

export const dashboardApiScreenOf = (entry: DashboardScreenEntry): DashboardScreen | null => {
  if (entry.id in DASHBOARD_API_SECTIONS()) return entry.id
  return entry.nav in DASHBOARD_API_SECTIONS() ? entry.nav : null
}
