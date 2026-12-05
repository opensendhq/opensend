import { DASHBOARD_DEFAULT_SCREEN, dashboardPath } from '@/constants/dashboard'
import { redirect } from 'react-router'

export const clientLoader = () => redirect(dashboardPath(DASHBOARD_DEFAULT_SCREEN))

export default function DashboardIndexRoute() {
  return null
}
