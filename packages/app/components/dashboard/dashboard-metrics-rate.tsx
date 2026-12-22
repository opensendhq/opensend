import { DESIGN_SYSTEM_METRICS_EVENT_LIST } from '@/constants/design-system-metrics'
import { designSystemPercent } from '@/lib/design-system-metrics'
import type { DesignSystemMetricsRateProps } from '@/types/interfaces/design-system-metrics'
import { AnimatedNumber } from '@repo/ui/components/animated-number'

export function DashboardMetricsRate({ event, value }: DesignSystemMetricsRateProps) {
  const entry = DESIGN_SYSTEM_METRICS_EVENT_LIST.find((candidate) => candidate.id === event)

  return (
    <span className="inline-flex items-center justify-end gap-1.5 tabular-nums">
      <span
        aria-hidden
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: entry?.color }}
      />
      <AnimatedNumber value={designSystemPercent(value)} />
    </span>
  )
}
