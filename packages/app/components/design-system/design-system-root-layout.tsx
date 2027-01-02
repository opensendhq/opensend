import { DashboardRootHtml } from '@/components/dashboard/dashboard-root-html'
import { DASHBOARD_LOOK_PREPAINT } from '@/constants/dashboard-root'
import { SiteProviders } from '@/providers/site-providers'
import type { DashboardRootLayoutProps } from '@/types/interfaces/dashboard-root'

export function DesignSystemRootLayout({ children }: DashboardRootLayoutProps) {
  return (
    <DashboardRootHtml prepaint={DASHBOARD_LOOK_PREPAINT}>
      <SiteProviders>{children}</SiteProviders>
    </DashboardRootHtml>
  )
}
