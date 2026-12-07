import { adminQueryClient } from '@/lib/admin-query-client'
import { DASHBOARD_TOOLTIP_SKIP_MS } from '@repo/app/constants/dashboard-root'
import { Toaster } from '@repo/ui/components/toaster'
import { TooltipProvider } from '@repo/ui/components/tooltip'
import { THEME_VALUES } from '@repo/ui/constants/account'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { useState, type PropsWithChildren } from 'react'

export function AdminProviders({ children }: PropsWithChildren) {
  const [client] = useState(adminQueryClient)

  return (
    <QueryClientProvider client={client}>
      <ThemeProvider
        attribute="class"
        enableSystem
        disableTransitionOnChange
        defaultTheme={THEME_VALUES.SYSTEM}
      >
        <TooltipProvider delayDuration={0} skipDelayDuration={DASHBOARD_TOOLTIP_SKIP_MS}>
          {children}
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
