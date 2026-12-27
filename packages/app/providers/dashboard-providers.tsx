import { dashboardQueryClient } from '@/lib/dashboard-query-client'
import { DashboardAppearanceProviders } from '@/providers/dashboard-appearance-providers'
import { Toaster } from '@repo/ui/components/toaster'
import { QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'

export function DashboardProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={dashboardQueryClient()}>
      <DashboardAppearanceProviders>
        {children}
        <Toaster />
      </DashboardAppearanceProviders>
    </QueryClientProvider>
  )
}
