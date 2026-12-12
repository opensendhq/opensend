import { DESIGN_SYSTEM_METRICS_ALL } from '@/constants/design-system-metrics'
import { HOMEPAGE_CHART_RANGE } from '@/constants/homepage'
import { HOMEPAGE_EVENT_LABELS } from '@/constants/homepage-console'
import { designSystemMetricsViewOf } from '@/lib/design-system-metrics'
import type { HomepageChart } from '@/types/interfaces/homepage'
import type { DesignSystemMetricsEvent } from '@/types/types/design-system-metrics'

export const homepageChartOf = (events: DesignSystemMetricsEvent[]): HomepageChart => {
  const view = designSystemMetricsViewOf(
    HOMEPAGE_CHART_RANGE,
    DESIGN_SYSTEM_METRICS_ALL,
    DESIGN_SYSTEM_METRICS_ALL,
  )

  return {
    rows: view.rows,
    totals: view.totals,
    series: events.flatMap((event) => {
      const entry = view.series.find((candidate) => candidate.id === event)
      return entry ? [{ ...entry, label: HOMEPAGE_EVENT_LABELS[event]() }] : []
    }),
  }
}
