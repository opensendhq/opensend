import {
  DAY_KEY_PATTERN,
  TIME_PRESET_DAYS,
  TIME_PRESET_LIST,
  TIME_RANGES,
} from '@repo/api/constants/ranges'
import { localDayKey, resolveTimeFilter, shiftDayKey } from '@repo/api/range-values'
import type { TimeFilterValue } from '@repo/api/types/interfaces/ranges'
import type { TimePreset } from '@repo/api/types/types/ranges'
import { parseDay } from '#ui/lib/date-time-fields'
import { localOffsetMinutes } from '#ui/lib/insights'
import type {
  TimeFilterValues,
  TimeRangeLimit,
  TimeRangeSpan,
} from '#ui/types/interfaces/analytics'

const isDay = (value: string): boolean => DAY_KEY_PATTERN.test(value) && Boolean(parseDay(value))

export const timeFilterOf = (values: TimeFilterValues, fallback: TimePreset): TimeFilterValue => {
  if (values.range !== TIME_RANGES.CUSTOM) return { range: values.range }
  if (isDay(values.from) && isDay(values.to) && values.from <= values.to) {
    return { range: values.range, from: values.from, to: values.to }
  }
  return { range: fallback }
}

export const todayKey = (now: Date = new Date()): string => localDayKey(now, localOffsetMinutes(now))

export const disabledPresets = (limit?: TimeRangeLimit): ReadonlySet<TimePreset> =>
  new Set(
    limit
      ? TIME_PRESET_LIST.filter(
          (preset) =>
            (limit.presets !== undefined && !limit.presets.includes(preset)) ||
            (limit.days !== undefined && TIME_PRESET_DAYS[preset] > limit.days),
        )
      : [],
  )

export const earliestDay = (
  limit: TimeRangeLimit | undefined,
  now: Date = new Date(),
): string | undefined =>
  limit?.days !== undefined ? shiftDayKey(todayKey(now), 1 - limit.days) : undefined

export const customDaysOf = (
  values: TimeFilterValues,
  fallback: TimePreset,
  limit?: TimeRangeLimit,
  now: Date = new Date(),
): TimeRangeSpan => {
  const offsetMinutes = localOffsetMinutes(now)
  const resolved = resolveTimeFilter(timeFilterOf(values, fallback), now, offsetMinutes)
  const start = localDayKey(new Date(resolved.from), offsetMinutes)
  const earliest = earliestDay(limit, now)
  return { from: earliest && start < earliest ? earliest : start, to: todayKey(now) }
}
