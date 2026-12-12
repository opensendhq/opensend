import type {
  DesignSystemMetricsEvent,
  DesignSystemMetricsStep,
} from '@/types/types/design-system-metrics'
import type { StackRow, StackSeries, TimePoint } from '@repo/ui/types/types/analytics'
import type { HexColor } from '@repo/ui/types/types/lib'

export interface DesignSystemMetricsEvents {
  DELIVERED: 'delivered'
  OPENED: 'opened'
  CLICKED: 'clicked'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
}

export interface DesignSystemMetricsSteps {
  HOUR: 'hour'
  DAY: 'day'
  MONTH: 'month'
}

export interface DesignSystemMetricsEventEntry {
  id: DesignSystemMetricsEvent
  label: () => string
  color: HexColor
}

export interface DesignSystemMetricsDomain {
  id: string
  name: string
  share: number
  rates: Record<DesignSystemMetricsEvent, number>
}

export interface DesignSystemMetricsWindow {
  step: DesignSystemMetricsStep
  start: string
  sent: number[]
  hint: string
}

export interface DesignSystemMetricsDomainRow {
  id: string
  name: string
  sent: number
  rates: Record<DesignSystemMetricsEvent, number>
}

export interface DesignSystemMetricsTotals {
  sent: number
  events: Record<DesignSystemMetricsEvent, number>
}

export interface DesignSystemMetricsView {
  hint: string
  rows: StackRow[]
  series: StackSeries[]
  totals: DesignSystemMetricsTotals
  domains: DesignSystemMetricsDomainRow[]
  bounceRate: TimePoint[]
  complaintRate: TimePoint[]
}

export interface DesignSystemMetricsRateProps {
  event: DesignSystemMetricsEvent
  value: number
}
