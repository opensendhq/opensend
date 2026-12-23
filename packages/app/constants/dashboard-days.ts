import { todayKey } from '@repo/ui/lib/time-range'

export const DASHBOARD_DAY_LOCALE: string = 'en-GB'

export const DASHBOARD_DAY_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
}

export const dashboardDayAt = (day: string): number => new Date(`${day}T00:00:00`).getTime()

export const dashboardDayLabel = (day: string = todayKey()): string =>
  new Date(dashboardDayAt(day)).toLocaleDateString(DASHBOARD_DAY_LOCALE, DASHBOARD_DAY_FORMAT)
