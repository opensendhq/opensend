import type { UndoDirections } from '#ui/types/interfaces/hooks'
import type { DATE_FORMATS, TIME_FORMATS, WEEK_STARTS } from '@repo/api/constants/settings'

export type TimeFormat = (typeof TIME_FORMATS)[keyof typeof TIME_FORMATS]

export type DateFormat = (typeof DATE_FORMATS)[keyof typeof DATE_FORMATS]

export type WeekStart = (typeof WEEK_STARTS)[keyof typeof WEEK_STARTS]

export type CalendarPreferences = {
  timezone: string
  timeFormat: TimeFormat
  dateFormat: DateFormat
  weekStart: WeekStart
  weekStartsOn: 0 | 1
  timePattern: string
  dayMonthPattern: string
  longDatePattern: string
  shortDatePattern: string
}

export type Origin = { clientX: number; clientY: number }

export type UndoDirection = UndoDirections[keyof UndoDirections]
