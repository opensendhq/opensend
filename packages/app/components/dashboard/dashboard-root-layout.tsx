import { DashboardOpeningScript } from '@/components/dashboard/dashboard-opening-script'
import { DashboardRootDocument } from '@/components/dashboard/dashboard-root-document'
import type { DashboardRootLayoutProps } from '@/types/interfaces/dashboard-root'
import { DashboardProviders } from '@/providers/dashboard-providers'

export function DashboardRootLayout({ children }: DashboardRootLayoutProps) {
  return (
    <DashboardRootDocument opening={<DashboardOpeningScript />}>
      <DashboardProviders>{children}</DashboardProviders>
    </DashboardRootDocument>
  )
}
