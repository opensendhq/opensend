import { TIME_RANGES } from '#api/constants/ranges'
import type { TimePreset } from '#api/types/types/ranges'

export const ADMIN_TIME_PRESETS: TimePreset[] = [
  TIME_RANGES.WEEK,
  TIME_RANGES.MONTH,
  TIME_RANGES.YEAR,
]

export const ADMIN_SPAN_PRESETS: TimePreset[] = [TIME_RANGES.TODAY, ...ADMIN_TIME_PRESETS]

export const ADMIN_TIME_DEFAULT: TimePreset = TIME_RANGES.MONTH

export const ADMIN_RANGE_MAX_DAYS: number = 366

export const ADMIN_SPAN_MAX_DAYS: number = 3660
