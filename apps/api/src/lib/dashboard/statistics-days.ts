import { DASHBOARD_STATISTICS_ZONE_OFFSET } from '#api/constants/dashboard-statistics'
import { MINUTE_MS } from '#api/constants/generals'
import { BUCKET_GRAIN_VALUES, RANGE_GRAIN_MS, RANGE_KEY_LENGTH } from '#api/constants/ranges'
import { instantOf, isTimezone, wallTimeOf } from '#api/lib/dashboard/automation-time'
import { isoOf } from '#api/lib/dashboard/page'
import type {
  DashboardBucketStart,
  DashboardCalendarDay,
} from '#api/types/interfaces/dashboard-statistics'
import type { BucketGrainValue } from '#api/types/types/ranges'

export const isNamedTimezone = (name: string): boolean =>
  !DASHBOARD_STATISTICS_ZONE_OFFSET.test(name) && isTimezone(name)

const calendarDayOf = (at: number): DashboardCalendarDay => {
  const date = new Date(at)
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() }
}

export const calendarDayIn = (value: string | undefined): DashboardCalendarDay | null => {
  const at = value ? Date.parse(value) : Number.NaN
  return Number.isNaN(at) ? null : calendarDayOf(at)
}

export const dayNumberOf = (day: DashboardCalendarDay): number =>
  Date.UTC(day.year, day.month - 1, day.day)

export const dayShifted = (day: DashboardCalendarDay, days: number): DashboardCalendarDay =>
  calendarDayOf(Date.UTC(day.year, day.month - 1, day.day + days))

export const todayIn = (at: number, zone: string | null): DashboardCalendarDay => {
  if (!zone) return calendarDayOf(at)
  const wall = wallTimeOf(at, zone)
  return { year: wall.year, month: wall.month, day: wall.day }
}

export const midnightOf = (day: DashboardCalendarDay, zone: string | null): number => {
  if (!zone) return dayNumberOf(day)
  const at = instantOf({ ...day, hour: 0, minute: 0 }, zone)
  return dayNumberOf(todayIn(at, zone)) < dayNumberOf(day)
    ? instantOf({ ...day, hour: 1, minute: 0 }, zone)
    : at
}

const zoneShiftOf = (at: number, zone: string): number => {
  const minute = at - (at % MINUTE_MS)
  const wall = wallTimeOf(minute, zone)
  return Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute) - minute
}

export const bucketKeyIn = (at: number, grain: BucketGrainValue, zone: string | null): string =>
  isoOf(zone ? at + zoneShiftOf(at, zone) : at).slice(0, RANGE_KEY_LENGTH[grain])

const nextStartOf = (at: number, grain: BucketGrainValue, zone: string | null): number =>
  zone && grain === BUCKET_GRAIN_VALUES.DAY
    ? midnightOf(dayShifted(todayIn(at, zone), 1), zone)
    : at + RANGE_GRAIN_MS[grain]

export const bucketStartsOf = (
  since: number,
  until: number,
  grain: BucketGrainValue,
  zone: string | null,
): DashboardBucketStart[] => {
  const starts: DashboardBucketStart[] = []
  const seen = new Set<string>()
  const first = zone ? since : since - (since % RANGE_GRAIN_MS[grain])
  for (let at = first; at < until; at = nextStartOf(at, grain, zone)) {
    const key = bucketKeyIn(at, grain, zone)
    if (seen.has(key)) continue
    seen.add(key)
    starts.push({ at, key })
  }
  return starts
}
