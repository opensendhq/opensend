import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_BYTES_PER_GIGABYTE,
  DASHBOARD_COMPACT_NUMBER,
  DASHBOARD_DAY_KEY_LENGTH,
  DASHBOARD_MOMENT_DAY,
  DASHBOARD_MOMENT_JOIN,
  DASHBOARD_MOMENT_TIME,
  DASHBOARD_NEVER,
  DASHBOARD_RESET_FORMAT,
  DASHBOARD_RESET_LOCALE,
  DASHBOARD_STORAGE_LIMIT_ID,
} from '@/constants/dashboard-live'
import { dashboardDayLabel } from '@/constants/dashboard-days'
import { sampleZone } from '@/lib/sample-zone'
import { m } from '@repo/messages/paraglide/messages'
import { formatBytes } from '@repo/ui/lib/files'
import { relativeTimeOf } from '@repo/ui/lib/relative-time'

export const dashboardAgo = (at: string | null): string =>
  at === null ? DASHBOARD_NEVER() : relativeTimeOf(at)

export const dashboardDay = (at: string): string =>
  dashboardDayLabel(at.slice(0, DASHBOARD_DAY_KEY_LENGTH))

export const dashboardLongDay = (at: string): string =>
  new Date(at).toLocaleDateString(DASHBOARD_RESET_LOCALE, DASHBOARD_RESET_FORMAT)

export const dashboardCompact = (value: number): string => DASHBOARD_COMPACT_NUMBER.format(value)

export const dashboardStorageValue = (value: number): string =>
  value < DASHBOARD_BYTES_PER_GIGABYTE
    ? formatBytes(value)
    : m['dashboard.format.gb']({ value: Number((value / DASHBOARD_BYTES_PER_GIGABYTE).toFixed(1)) })

export const dashboardLimitValue = (id: string, value: number): string =>
  id === DASHBOARD_STORAGE_LIMIT_ID ? dashboardStorageValue(value) : dashboardCompact(value)

export const dashboardMoment = (at: string): string => {
  const moment = new Date(at)
  const day = moment.toLocaleDateString(DASHBOARD_RESET_LOCALE, {
    ...DASHBOARD_MOMENT_DAY,
    timeZone: sampleZone(),
  })
  const time = moment.toLocaleTimeString(DASHBOARD_RESET_LOCALE, {
    ...DASHBOARD_MOMENT_TIME,
    timeZone: sampleZone(),
  })
  return `${day}${DASHBOARD_MOMENT_JOIN}${time}`
}

export const dashboardCountLabel = (count: number, one: string, many: string): string =>
  count === 0
    ? m['dashboard.format.no']({ many })
    : `${count.toLocaleString(getLocale())} ${count === 1 ? one : many}`
