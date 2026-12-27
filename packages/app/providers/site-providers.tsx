import { siteQueryClient } from '@/lib/site-query-client'
import { DashboardAppearanceProviders } from '@/providers/dashboard-appearance-providers'
import { QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'

export function SiteProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={siteQueryClient()}>
      <DashboardAppearanceProviders>{children}</DashboardAppearanceProviders>
    </QueryClientProvider>
  )
}
