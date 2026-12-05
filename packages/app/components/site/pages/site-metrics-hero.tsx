import { SiteMetricsBoard } from '@/components/site/pages/site-metrics-board'
import {
  SITE_METRICS_CYCLE_MS,
  SITE_METRICS_DEFAULT_RANGE,
  SITE_METRICS_PERIOD_TABS,
} from '@/constants/site-metrics'
import { SITE_OPERATIONS_HERO_WINDOW_CLASS } from '@/constants/site-operations'
import type { TimeRange } from '@repo/api/types/types/ranges'
import { m } from '@repo/messages/paraglide/messages'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { cn } from '@repo/ui/lib/utils'
import { useRef, useState } from 'react'

export function SiteMetricsHero() {
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const [chosen, setChosen] = useState<TimeRange | null>(null)
  const tabs = SITE_METRICS_PERIOD_TABS()
  const turn = useCycle(tabs.length, SITE_METRICS_CYCLE_MS, alive && !chosen)
  const range = chosen ?? tabs[turn]?.value ?? SITE_METRICS_DEFAULT_RANGE

  return (
    <div
      ref={frame}
      onFocusCapture={() => setChosen(range)}
      className={cn(
        'bg-card rounded-surface min-w-0 overflow-hidden border',
        SITE_OPERATIONS_HERO_WINDOW_CLASS,
      )}
    >
      <FigureTabs
        items={tabs}
        value={range}
        onValueChange={setChosen}
        aria-label={m['site.metrics.periodTabs']()}
        className="border-b"
      />
      <div className="bg-background p-4 sm:p-6">
        <SiteMetricsBoard range={range} wide />
      </div>
    </div>
  )
}
