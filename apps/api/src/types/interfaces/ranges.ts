import type { BucketGrainValue, TimeRange } from '#api/types/types/ranges'

export interface ResolvedRangeValue {
  from: string
  to: string
  offsetMinutes: number
  grain: BucketGrainValue
  buckets: string[]
}

export interface BucketGrainValues {
  MINUTE: 'minute'
  HOUR: 'hour'
  DAY: 'day'
}

export interface RangeKeys {
  H1: '1h'
  H24: '24h'
  D7: '7d'
  D30: '30d'
  D90: '90d'
  Y1: '1y'
  ALL: 'all'
}

export interface TimeRanges {
  TODAY: 'today'
  WEEK: 'week'
  MONTH: 'month'
  YEAR: 'year'
  ALL: 'all'
  CUSTOM: 'custom'
}

export interface TimeFilterValue {
  range: TimeRange
  from?: string
  to?: string
}

export interface TimeQueryValue extends TimeFilterValue {
  offsetMinutes: number
}

export interface TimeWindowValue {
  resolved: ResolvedRangeValue
  from: Date
  to: Date
  previous: Date
  allTime: boolean
  endsNow: boolean
}
