import { ADMIN_DAY_START } from '#api/constants/admin-data'
import { DASHBOARD_DAY_KEY_LENGTH } from '#api/constants/dashboard'
import { DAY_MS } from '#api/constants/generals'
import { TIME_PRESET_DAYS } from '#api/constants/ranges'
import type { AdminWindow } from '#api/types/interfaces/admin-data'
import type { TimePreset } from '#api/types/types/ranges'

export const adminDayKey = (at: number): string =>
  new Date(at).toISOString().slice(0, DASHBOARD_DAY_KEY_LENGTH)

export const adminDayStart = (day: string): number => Date.parse(`${day}${ADMIN_DAY_START}`)

const daysBetween = (from: number, to: number): string[] => {
  const days: string[] = []
  for (let at = from; at <= to; at += DAY_MS) days.push(adminDayKey(at))
  return days
}

const windowBetween = (from: number, to: number): AdminWindow => {
  const days = daysBetween(from, to)
  const shift = days.length * DAY_MS
  return { from, to, earlier: { from: from - shift, to: to - shift }, days }
}

export const adminPresetWindow = (preset: TimePreset, now: number): AdminWindow => {
  const today = adminDayStart(adminDayKey(now))
  return windowBetween(today - (TIME_PRESET_DAYS[preset] - 1) * DAY_MS, now)
}

export const adminCustomWindow = (fromDay: string, toDay: string, now: number): AdminWindow => {
  const from = Math.min(adminDayStart(fromDay), adminDayStart(adminDayKey(now)))
  return windowBetween(from, Math.max(from, Math.min(adminDayStart(toDay) + DAY_MS - 1, now)))
}
