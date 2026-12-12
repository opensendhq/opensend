import { HomepageConsoleMetrics } from '@/components/homepage/homepage-console-metrics'
import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { HOMEPAGE_LIVE_STATUS } from '@/constants/homepage'
import { ChartLine } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { StatusDot } from '@repo/ui/components/status-dot'

export function HomepageProductMetrics() {
  return (
    <SiteWindow
      label={m['homepage.console.preview']()}
      className="shadow-overlay"
      title={
        <>
          <ChartLine aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            {DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.METRICS]?.()}
          </span>
          <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs font-normal">
            <StatusDot status={HOMEPAGE_LIVE_STATUS} />
            {m['homepage.hero.live']()}
          </span>
        </>
      }
    >
      <div className="bg-background p-4 sm:p-6">
        <HomepageConsoleMetrics />
      </div>
    </SiteWindow>
  )
}
