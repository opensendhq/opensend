import type { BucketGrainValue, RangeKeyValue, TimePreset, TimeRange } from '#api/types/types/ranges'
import { MINUTE_MS } from '#api/constants/generals'
import type { BucketGrainValues, RangeKeys, TimeRanges } from '#api/types/interfaces/ranges'

export const BUCKET_GRAIN_VALUES: BucketGrainValues = {
  MINUTE: 'minute',
  HOUR: 'hour',
  DAY: 'day',
}

export const RANGE_KEYS: RangeKeys = {
  H1: '1h',
  H24: '24h',
  D7: '7d',
  D30: '30d',
  D90: '90d',
  Y1: '1y',
  ALL: 'all',
}

export const RANGE_GRAIN_MS: Record<BucketGrainValue, number> = {
  minute: MINUTE_MS,
  hour: 60 * MINUTE_MS,
  day: 24 * 60 * MINUTE_MS,
}

export const RANGE_KEY_LENGTH: Record<BucketGrainValue, number> = {
  minute: 16,
  hour: 13,
  day: 10,
}

export const RANGES: Record<RangeKeyValue, { minutes: number; grain: BucketGrainValue }> = {
  '1h': { minutes: 60, grain: BUCKET_GRAIN_VALUES.MINUTE },
  '24h': { minutes: 24 * 60, grain: BUCKET_GRAIN_VALUES.HOUR },
  '7d': { minutes: 7 * 24 * 60, grain: BUCKET_GRAIN_VALUES.DAY },
  '30d': { minutes: 30 * 24 * 60, grain: BUCKET_GRAIN_VALUES.DAY },
  '90d': { minutes: 90 * 24 * 60, grain: BUCKET_GRAIN_VALUES.DAY },
  '1y': { minutes: 365 * 24 * 60, grain: BUCKET_GRAIN_VALUES.DAY },
  all: { minutes: 3 * 365 * 24 * 60, grain: BUCKET_GRAIN_VALUES.DAY },
}

export const TIME_RANGES: TimeRanges = {
  TODAY: 'today',
  WEEK: 'week',
  MONTH: 'month',
  YEAR: 'year',
  ALL: 'all',
  CUSTOM: 'custom',
}

export const TIME_PRESET_LIST: TimePreset[] = [
  TIME_RANGES.TODAY,
  TIME_RANGES.WEEK,
  TIME_RANGES.MONTH,
  TIME_RANGES.YEAR,
  TIME_RANGES.ALL,
]

export const TIME_RANGE_LIST: TimeRange[] = [...TIME_PRESET_LIST, TIME_RANGES.CUSTOM]

export const TIME_PRESET_WINDOWS: Record<TimePreset, RangeKeyValue> = {
  [TIME_RANGES.TODAY]: RANGE_KEYS.H24,
  [TIME_RANGES.WEEK]: RANGE_KEYS.D7,
  [TIME_RANGES.MONTH]: RANGE_KEYS.D30,
  [TIME_RANGES.YEAR]: RANGE_KEYS.Y1,
  [TIME_RANGES.ALL]: RANGE_KEYS.ALL,
}

export const TIME_PRESET_DAYS: Record<TimePreset, number> = {
  [TIME_RANGES.TODAY]: 1,
  [TIME_RANGES.WEEK]: 7,
  [TIME_RANGES.MONTH]: 30,
  [TIME_RANGES.YEAR]: 365,
  [TIME_RANGES.ALL]: Number.POSITIVE_INFINITY,
}

export const TIME_CUSTOM_FALLBACK: TimePreset = TIME_RANGES.WEEK

export const CUSTOM_HOURLY_MAX_DAYS: number = 2

export const DAY_KEY_PATTERN: RegExp = /^\d{4}-\d{2}-\d{2}$/
