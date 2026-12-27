import {
  DESIGN_SYSTEM_CHART_ACCENT,
  DESIGN_SYSTEM_ICON_CONTEXT,
} from '@/constants/design-system-context'
import { ChartSurfaceContext } from '@repo/ui/components/dither-kit/chart-surface-context'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { HomepageHeader } from '@/components/homepage/homepage-header'
import { HomepageFooter } from '@/components/homepage/homepage-footer'
import { HomepageBanner } from '@/components/homepage/homepage-banner'
import { ChartAccentContext } from '@repo/ui/lib/chart-accent-context'
import type { HomepageFrameProps } from '@/types/interfaces/homepage'
import { CHART_SURFACES } from '@repo/ui/constants/chart-surface'
import { HOMEPAGE_RAILS_CLASS } from '@/constants/homepage'
import { IconContext } from '@phosphor-icons/react'
import { cn } from '@repo/ui/lib/utils'

export function HomepageFrame({ children }: HomepageFrameProps) {
  useDesignSystemScope()

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <ChartSurfaceContext value={CHART_SURFACES.PLAIN}>
        <ChartAccentContext value={DESIGN_SYSTEM_CHART_ACCENT}>
          <div className="bg-background text-foreground relative flex min-h-dvh w-full min-w-0 flex-col overflow-x-clip text-sm">
            <HomepageBanner />
            <HomepageHeader />
            <main className={cn(HOMEPAGE_RAILS_CLASS, 'min-w-0 flex-1')}>{children}</main>
            <HomepageFooter />
          </div>
        </ChartAccentContext>
      </ChartSurfaceContext>
    </IconContext.Provider>
  )
}
