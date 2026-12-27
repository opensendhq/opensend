import { DAY_KEY_PATTERN } from '@repo/api/constants/ranges'
import type { CalendarProps } from '#ui/types/types/ui'
import type { LateLoad } from '#ui/types/types/lib'
import { quietly } from '#ui/lib/lazy-chunk'

export const loadCalendar: LateLoad<CalendarProps> = () =>
  import('#ui/components/calendar').then((module) => ({ default: module.Calendar }))

export const preloadCalendar = () => quietly(loadCalendar)

export const parseDay = (value: string | undefined): Date | undefined => {
  if (!value || !DAY_KEY_PATTERN.test(value)) return undefined
  const [year = 0, month = 0, date = 0] = value.split('-').map(Number)
  const day = new Date(year, month - 1, date)
  const real = day.getFullYear() === year && day.getMonth() === month - 1 && day.getDate() === date
  return real ? day : undefined
}
