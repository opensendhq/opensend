import { DashboardWebhooks } from '@/components/dashboard/dashboard-webhooks'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.WEBHOOKS]?.())

export default function DashboardWebhooksRoute() {
  return <DashboardWebhooks />
}
