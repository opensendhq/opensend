import { DAY_MS, MINUTE_MS } from '#api/constants/generals'
import {
  BUCKET_GRAIN_VALUES,
  CUSTOM_HOURLY_MAX_DAYS,
  RANGE_GRAIN_MS,
  RANGE_KEY_LENGTH,
  RANGES,
  TIME_CUSTOM_FALLBACK,
  TIME_PRESET_WINDOWS,
  TIME_RANGES,
} from '#api/constants/ranges'
import type {
  ResolvedRangeValue,
  TimeFilterValue,
  TimeQueryValue,
  TimeWindowValue,
} from '#api/types/interfaces/ranges'
import type { BucketGrainValue, RangeKeyValue, TimePreset, TimeRange } from '#api/types/types/ranges'

export const localOffsetMinutes = (now: Date = new Date()): number => -now.getTimezoneOffset()

export const resolveRange = (
  range: RangeKeyValue,
  now: Date = new Date(),
  offsetMinutes: number = localOffsetMinutes(now),
): ResolvedRangeValue => {
  const { minutes, grain } = RANGES[range]
  const bucketMs = RANGE_GRAIN_MS[grain]
  const count = Math.round((minutes * MINUTE_MS) / bucketMs)

  const offsetMs = offsetMinutes * MINUTE_MS
  const currentBucket = Math.floor((now.getTime() + offsetMs) / bucketMs) * bucketMs
  const firstBucket = currentBucket - (count - 1) * bucketMs

  return {
    from: new Date(firstBucket - offsetMs).toISOString(),
    to: now.toISOString(),
    offsetMinutes,
    grain,
    buckets: Array.from({ length: count }, (_, index) =>
      new Date(firstBucket + index * bucketMs).toISOString().slice(0, RANGE_KEY_LENGTH[grain]),
    ),
  }
}

const dayStartMs = (day: string): number => Date.parse(`${day}T00:00:00Z`)

export const localDayKey = (now: Date, offsetMinutes: number): string =>
  new Date(now.getTime() + offsetMinutes * MINUTE_MS).toISOString().slice(0, 10)

export const shiftDayKey = (day: string, days: number): string =>
  new Date(dayStartMs(day) + days * DAY_MS).toISOString().slice(0, 10)

export const customSpanDays = (fromDay: string, toDay: string): number =>
  Math.round((dayStartMs(toDay) - dayStartMs(fromDay)) / DAY_MS) + 1

export const customGrainOf = (fromDay: string, toDay: string): BucketGrainValue =>
  customSpanDays(fromDay, toDay) <= CUSTOM_HOURLY_MAX_DAYS
    ? BUCKET_GRAIN_VALUES.HOUR
    : BUCKET_GRAIN_VALUES.DAY

export const resolveCustomRange = (
  fromDay: string,
  toDay: string,
  now: Date = new Date(),
  offsetMinutes: number = localOffsetMinutes(now),
): ResolvedRangeValue => {
  const grain = customGrainOf(fromDay, toDay)
  const bucketMs = RANGE_GRAIN_MS[grain]
  const offsetMs = offsetMinutes * MINUTE_MS
  const startLocal = dayStartMs(fromDay)
  const endLocal = dayStartMs(toDay) + DAY_MS
  const nowBucketEnd = Math.floor((now.getTime() + offsetMs) / bucketMs) * bucketMs + bucketMs
  const count = Math.max(1, Math.round((Math.min(endLocal, nowBucketEnd) - startLocal) / bucketMs))
  const from = startLocal - offsetMs

  return {
    from: new Date(from).toISOString(),
    to: new Date(Math.max(from, Math.min(endLocal - offsetMs, now.getTime()))).toISOString(),
    offsetMinutes,
    grain,
    buckets: Array.from({ length: count }, (_, index) =>
      new Date(startLocal + index * bucketMs).toISOString().slice(0, RANGE_KEY_LENGTH[grain]),
    ),
  }
}

export const presetOf = (range: TimeRange): TimePreset =>
  range === TIME_RANGES.CUSTOM ? TIME_CUSTOM_FALLBACK : range

export const resolveTimeFilter = (
  filter: TimeFilterValue,
  now: Date = new Date(),
  offsetMinutes: number = localOffsetMinutes(now),
): ResolvedRangeValue =>
  filter.range === TIME_RANGES.CUSTOM && filter.from && filter.to
    ? resolveCustomRange(filter.from, filter.to, now, offsetMinutes)
    : resolveRange(TIME_PRESET_WINDOWS[presetOf(filter.range)], now, offsetMinutes)

export const timeWindowOf = (query: TimeQueryValue, now: Date = new Date()): TimeWindowValue => {
  const resolved = resolveTimeFilter(query, now, query.offsetMinutes)
  const from = new Date(resolved.from)
  const to = new Date(resolved.to)
  return {
    resolved,
    from,
    to,
    previous: new Date(from.getTime() - (to.getTime() - from.getTime())),
    allTime: query.range === TIME_RANGES.ALL,
    endsNow: to.getTime() >= now.getTime(),
  }
}
