import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_METRICS_LOCALE: string = 'en'

export const DASHBOARD_METRICS_TICK: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_METRICS_LABEL: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_WEEKDAY_ORDER: number[] = [1, 2, 3, 4, 5, 6, 0]

export const DASHBOARD_WEEKDAY_TICKS = (): string[] => [
  m['dashboard.live.weekdayTicks.0'](),
  m['dashboard.live.weekdayTicks.1'](),
  m['dashboard.live.weekdayTicks.2'](),
  m['dashboard.live.weekdayTicks.3'](),
  m['dashboard.live.weekdayTicks.4'](),
  m['dashboard.live.weekdayTicks.5'](),
  m['dashboard.live.weekdayTicks.6'](),
]

export const DASHBOARD_WEEKDAY_NAMES = (): string[] => [
  m['dashboard.live.weekdayNames.0'](),
  m['dashboard.live.weekdayNames.1'](),
  m['dashboard.live.weekdayNames.2'](),
  m['dashboard.live.weekdayNames.3'](),
  m['dashboard.live.weekdayNames.4'](),
  m['dashboard.live.weekdayNames.5'](),
  m['dashboard.live.weekdayNames.6'](),
]

export const DASHBOARD_RATE_SCALE: number = 10_000

export const DASHBOARD_METRICS_TODAY = (): string => m['dashboard.live.metricsToday']()
