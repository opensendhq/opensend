import { DASHBOARD_TOOLTIP_SKIP_MS } from '@/constants/dashboard-root'
import { dashboardQueryClient } from '@/lib/dashboard-query-client'
import { SidebarProvider } from '@repo/ui/components/context/sidebar-provider'
import { Toaster } from '@repo/ui/components/toaster'
import { TooltipProvider } from '@repo/ui/components/tooltip'
import { THEME_VALUES } from '@repo/ui/constants/account'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8'
import type { PropsWithChildren } from 'react'

export function DashboardProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={dashboardQueryClient()}>
      <NuqsAdapter>
        <ThemeProvider
          attribute="class"
          enableSystem
          disableTransitionOnChange
          defaultTheme={THEME_VALUES.SYSTEM}
        >
          <TooltipProvider delayDuration={0} skipDelayDuration={DASHBOARD_TOOLTIP_SKIP_MS}>
            <SidebarProvider>
              {children}
              <Toaster />
            </SidebarProvider>
          </TooltipProvider>
        </ThemeProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  )
}
