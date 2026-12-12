import { DashboardApiKeys } from '@/components/dashboard/dashboard-api-keys'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.API_KEYS]?.())

export default function DashboardApiKeysRoute() {
  return <DashboardApiKeys />
}
