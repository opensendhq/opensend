import {
  DASHBOARD_AUTOMATION_WAIT_MAX_MS,
  DASHBOARD_CLOCK_FORMAT,
  DASHBOARD_CLOCK_LOCALE,
  DASHBOARD_CLOCK_SEPARATOR,
  DASHBOARD_DAYS_PER_WEEK,
  DASHBOARD_DAY_DIGITS,
  DASHBOARD_DAY_KEY_SEPARATOR,
  DASHBOARD_DAY_ONLY,
  DASHBOARD_DAY_SHAPE,
  DASHBOARD_DURATION_MS,
  DASHBOARD_EARLIEST_ZONE,
  DASHBOARD_EPOCH_DIGITS,
  DASHBOARD_EPOCH_SECONDS_BELOW,
  DASHBOARD_MINUTES_PER_HOUR,
  DASHBOARD_MONTHS_PER_YEAR,
  DASHBOARD_MONTH_DAY_START,
  DASHBOARD_MS_PER_SECOND,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_SCHEDULE_SEARCH_DAYS,
  DASHBOARD_SCHEDULE_SEARCH_MONTHS,
  DASHBOARD_WEEKDAY_ORDER,
  DASHBOARD_YEAR_DIGITS,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_DAY_KEY_LENGTH, DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import type {
  DashboardAutomationRunRow,
  DashboardAutomationSettings,
  DashboardAutomationTrigger,
  DashboardRunPerson,
  DashboardSendWindow,
  DashboardWallTime,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardDurationUnit, DashboardWeekday } from '#api/types/types/dashboard-automations'
import type { DashboardContactRow } from '#api/types/interfaces/dashboard'

export const isTimezone = (name: string): boolean => {
  try {
    new Intl.DateTimeFormat(DASHBOARD_CLOCK_LOCALE, { timeZone: name })
    return true
  } catch {
    return false
  }
}

const zoneHeld = (settings: DashboardAutomationSettings, held: unknown): string => {
  const zone = typeof held === 'string' ? held.trim() : ''
  return zone && isTimezone(zone) ? zone : settings.timezone
}

export const personZoneOf = (
  settings: DashboardAutomationSettings,
  person: DashboardRunPerson,
  run: DashboardAutomationRunRow,
): string => {
  const name = settings.timezoneProperty
  if (!name) return settings.timezone
  return zoneHeld(settings, person.contact?.properties?.[name] ?? run.data[name])
}

export const contactZoneOf = (
  settings: DashboardAutomationSettings,
  contact: DashboardContactRow | null,
): string => {
  const name = settings.timezoneProperty
  if (!name) return settings.timezone
  return zoneHeld(settings, contact?.properties?.[name])
}

export const sweepZoneOf = (settings: DashboardAutomationSettings): string =>
  settings.timezoneProperty ? DASHBOARD_EARLIEST_ZONE : settings.timezone

export const wallTimeOf = (at: number, timezone: string): DashboardWallTime => {
  const parts = new Intl.DateTimeFormat(DASHBOARD_CLOCK_LOCALE, {
    ...DASHBOARD_CLOCK_FORMAT,
    timeZone: timezone,
  }).formatToParts(new Date(at))
  const read = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value ?? 0)
  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour'),
    minute: read('minute'),
  }
}

const plainUtc = (wall: DashboardWallTime): number =>
  Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute)

export const instantOf = (wall: DashboardWallTime, timezone: string): number => {
  const guess = plainUtc(wall)
  const shiftAt = (at: number): number => plainUtc(wallTimeOf(at, timezone)) - at
  const first = guess - shiftAt(guess)
  return guess - shiftAt(first)
}

export const minuteOfDay = (clock: string): number => {
  const [hour, minute] = clock.split(DASHBOARD_CLOCK_SEPARATOR)
  return Number(hour ?? 0) * DASHBOARD_MINUTES_PER_HOUR + Number(minute ?? 0)
}

const dayShifted = (wall: DashboardWallTime, days: number, minutes: number): DashboardWallTime => {
  const moved = new Date(Date.UTC(wall.year, wall.month - 1, wall.day + days))
  return {
    year: moved.getUTCFullYear(),
    month: moved.getUTCMonth() + 1,
    day: moved.getUTCDate(),
    hour: Math.floor(minutes / DASHBOARD_MINUTES_PER_HOUR),
    minute: minutes % DASHBOARD_MINUTES_PER_HOUR,
  }
}

export const weekdayOf = (wall: DashboardWallTime): DashboardWeekday =>
  DASHBOARD_WEEKDAY_ORDER[
    new Date(Date.UTC(wall.year, wall.month - 1, wall.day)).getUTCDay() % DASHBOARD_DAYS_PER_WEEK
  ] ?? DASHBOARD_WEEKDAY_ORDER[0]!

export const nextClockTime = (
  after: number,
  timezone: string,
  clock: string,
  days: readonly DashboardWeekday[],
): number => {
  const today = wallTimeOf(after, timezone)
  const minutes = minuteOfDay(clock)
  for (let offset = 0; offset < DASHBOARD_SCHEDULE_SEARCH_DAYS; offset += 1) {
    const wall = dayShifted(today, offset, minutes)
    if (days.length > 0 && !days.includes(weekdayOf(wall))) continue
    const candidate = instantOf(wall, timezone)
    if (candidate > after) return candidate
  }
  return after + DASHBOARD_DAY_MS
}

const nextMonthDay = (after: number, timezone: string, clock: string, day: number): number => {
  const today = wallTimeOf(after, timezone)
  const minutes = minuteOfDay(clock)
  for (let offset = 0; offset < DASHBOARD_SCHEDULE_SEARCH_MONTHS; offset += 1) {
    const month = today.month - 1 + offset
    const candidate = instantOf(
      {
        year: today.year + Math.floor(month / DASHBOARD_MONTHS_PER_YEAR),
        month: (month % DASHBOARD_MONTHS_PER_YEAR) + 1,
        day,
        hour: Math.floor(minutes / DASHBOARD_MINUTES_PER_HOUR),
        minute: minutes % DASHBOARD_MINUTES_PER_HOUR,
      },
      timezone,
    )
    if (candidate > after) return candidate
  }
  return after + DASHBOARD_DAY_MS
}

export const nextFireOf = (
  trigger: DashboardAutomationTrigger,
  after: number,
  timezone: string,
): number | null => {
  if (!trigger.time) return null
  if (trigger.every === DASHBOARD_SCHEDULE_INTERVALS.MONTH) {
    return nextMonthDay(after, timezone, trigger.time, trigger.dayOfMonth ?? 1)
  }
  const weekly = trigger.every === DASHBOARD_SCHEDULE_INTERVALS.WEEK
  return nextClockTime(after, timezone, trigger.time, weekly ? (trigger.days ?? []) : [])
}

export const durationMs = (amount: number, unit: DashboardDurationUnit): number =>
  Math.min(amount * DASHBOARD_DURATION_MS[unit], DASHBOARD_AUTOMATION_WAIT_MAX_MS)

export const insideWindow = (
  window: DashboardSendWindow | null,
  at: number,
  timezone: string,
): boolean => {
  if (!window || window.days.length === 0) return true
  const wall = wallTimeOf(at, timezone)
  const minutes = wall.hour * DASHBOARD_MINUTES_PER_HOUR + wall.minute
  return (
    window.days.includes(weekdayOf(wall)) &&
    minutes >= minuteOfDay(window.from) &&
    minutes < minuteOfDay(window.to)
  )
}

export const windowOpensAt = (
  window: DashboardSendWindow | null,
  at: number,
  timezone: string,
): number =>
  !window || insideWindow(window, at, timezone)
    ? at
    : nextClockTime(at, timezone, window.from, window.days)

export const dateMomentOf = (
  text: string,
  clock: string | undefined,
  timezone: string,
): number | null => {
  const plain = text.trim()
  const day = DASHBOARD_DAY_ONLY.exec(plain)
  if (day) {
    const minutes = clock ? minuteOfDay(clock) : 0
    const [, year = '', month = '', date = ''] = day
    const at = instantOf(
      {
        year: Number(year),
        month: Number(month),
        day: Number(date),
        hour: Math.floor(minutes / DASHBOARD_MINUTES_PER_HOUR),
        minute: minutes % DASHBOARD_MINUTES_PER_HOUR,
      },
      timezone,
    )
    return Number.isNaN(at) ? null : at
  }
  if (DASHBOARD_EPOCH_DIGITS.test(plain)) {
    const count = Number(plain)
    return count < DASHBOARD_EPOCH_SECONDS_BELOW ? count * DASHBOARD_MS_PER_SECOND : count
  }
  const moment = Date.parse(plain)
  return Number.isNaN(moment) ? null : moment
}

export const dayKeyOf = (at: number, timezone: string): string => {
  const wall = wallTimeOf(at, timezone)
  return [wall.year, wall.month, wall.day]
    .map((part, index) =>
      String(part).padStart(index === 0 ? DASHBOARD_YEAR_DIGITS : DASHBOARD_DAY_DIGITS, '0'),
    )
    .join(DASHBOARD_DAY_KEY_SEPARATOR)
}

export const dayNumberOf = (text: string): number | null => {
  const match = DASHBOARD_DAY_SHAPE.exec(text)
  if (!match) return null
  const [, year = '', month = '', day = ''] = match
  const at = Date.UTC(Number(year), Number(month) - 1, Number(day))
  return Number.isNaN(at) ? null : Math.round(at / DASHBOARD_DAY_MS)
}

export const sameMonthDay = (left: string, right: string): boolean =>
  left.slice(DASHBOARD_MONTH_DAY_START, DASHBOARD_DAY_KEY_LENGTH) ===
  right.slice(DASHBOARD_MONTH_DAY_START, DASHBOARD_DAY_KEY_LENGTH)
