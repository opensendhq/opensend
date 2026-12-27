import { DashboardRootDocument } from '@/components/dashboard/dashboard-root-document'
import { warmSitePage } from '@/lib/site-page-warm'
import { SiteProviders } from '@/providers/site-providers'
import type { DashboardRootLayoutProps } from '@/types/interfaces/dashboard-root'
import { LinkPrefetch } from '@repo/ui/components/link-prefetch'

export function SiteRootLayout({ children }: DashboardRootLayoutProps) {
  return (
    <DashboardRootDocument>
      <SiteProviders>{children}</SiteProviders>
      <LinkPrefetch onPage={warmSitePage} />
    </DashboardRootDocument>
  )
}
