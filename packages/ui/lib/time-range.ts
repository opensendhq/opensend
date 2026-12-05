import {
  DAY_KEY_PATTERN,
  TIME_PRESET_DAYS,
  TIME_PRESET_LIST,
  TIME_PRESET_WINDOWS,
  TIME_RANGES,
} from '@repo/api/constants/ranges'
import { localDayKey, presetOf, resolveTimeFilter, shiftDayKey } from '@repo/api/range-values'
import type { TimeFilterValue } from '@repo/api/types/interfaces/ranges'
import type { TimePreset } from '@repo/api/types/types/ranges'
import { TIME_RANGE_DAY_FORMAT, TIME_RANGE_DAY_YEAR_FORMAT } from '#ui/constants/analytics'
import { parseDay } from '#ui/lib/date-time-fields'
import { localOffsetMinutes, windowPhrase } from '#ui/lib/insights'
import type {
  TimeFilterValues,
  TimeRangeLimit,
  TimeRangeSpan,
} from '#ui/types/interfaces/analytics'
import { m } from '@repo/messages/paraglide/messages'
import { format } from 'date-fns'

const isDay = (value: string): boolean => DAY_KEY_PATTERN.test(value) && Boolean(parseDay(value))

export const timeFilterOf = (values: TimeFilterValues, fallback: TimePreset): TimeFilterValue => {
  if (values.range !== TIME_RANGES.CUSTOM) return { range: values.range }
  if (isDay(values.from) && isDay(values.to) && values.from <= values.to) {
    return { range: values.range, from: values.from, to: values.to }
  }
  return { range: fallback }
}

export const todayKey = (now: Date = new Date()): string => localDayKey(now, localOffsetMinutes(now))

const dayLabel = (day: string, now: Date): string => {
  const date = parseDay(day) ?? now
  return format(
    date,
    date.getFullYear() === now.getFullYear() ? TIME_RANGE_DAY_FORMAT : TIME_RANGE_DAY_YEAR_FORMAT,
  )
}

export const timeRangeSpanLabel = (filter: TimeFilterValue, now: Date = new Date()): string => {
  if (filter.range === TIME_RANGES.CUSTOM && filter.from && filter.to) {
    return filter.from === filter.to
      ? dayLabel(filter.from, now)
      : m['app.timeRange.between']({ from: dayLabel(filter.from, now), to: dayLabel(filter.to, now) })
  }
  return windowPhrase(TIME_PRESET_WINDOWS[presetOf(filter.range)])
}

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
