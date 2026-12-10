import { DashboardRootLayout } from '@/components/dashboard/dashboard-root-layout'
import { warmSitePage } from '@/lib/site-page-warm'
import type { DashboardRootLayoutProps } from '@/types/interfaces/dashboard-root'
import { LinkPrefetch } from '@repo/ui/components/link-prefetch'

export function SiteRootLayout({ children }: DashboardRootLayoutProps) {
  return (
    <DashboardRootLayout tail={<LinkPrefetch onPage={warmSitePage} />}>{children}</DashboardRootLayout>
  )
}
