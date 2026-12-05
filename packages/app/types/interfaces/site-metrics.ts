import type { TimeRange } from '@repo/api/types/types/ranges'

export interface SiteMetricsSteps {
  DOMAIN: 'domain'
  EVENT: 'event'
  PERIOD: 'period'
}

export interface SiteMetricsBoardProps {
  range: TimeRange
  domain?: string
  event?: string
  tiles?: boolean
  wide?: boolean
  filter?: string
  height?: number
}
