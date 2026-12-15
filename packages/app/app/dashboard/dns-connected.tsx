import { DashboardDnsConnected } from '@/components/dashboard/dashboard-dns-connected'
import { DASHBOARD_DNS_CONNECTED_TITLE } from '@/constants/dashboard-dns-connected'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_DNS_CONNECTED_TITLE())

export default function DashboardDnsConnectedRoute() {
  return <DashboardDnsConnected />
}
