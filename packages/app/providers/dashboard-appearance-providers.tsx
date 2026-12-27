import { DASHBOARD_TOOLTIP_SKIP_MS } from '@/constants/dashboard-root'
import { TooltipProvider } from '@repo/ui/components/tooltip'
import { THEME_VALUES } from '@repo/ui/constants/account'
import { ThemeProvider } from 'next-themes'
import type { PropsWithChildren } from 'react'

export function DashboardAppearanceProviders({ children }: PropsWithChildren) {
  return (
    <ThemeProvider
      attribute="class"
      enableSystem
      disableTransitionOnChange
      defaultTheme={THEME_VALUES.SYSTEM}
    >
      <TooltipProvider delayDuration={0} skipDelayDuration={DASHBOARD_TOOLTIP_SKIP_MS}>
        <div className="flex min-h-svh w-full">{children}</div>
      </TooltipProvider>
    </ThemeProvider>
  )
}
