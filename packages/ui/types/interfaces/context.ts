import type { DateFormat, TimeFormat, WeekStart } from '#ui/types/types/hooks'

export interface UiSettings {
  animations?: boolean
  timezone?: string
  timeFormat?: TimeFormat
  dateFormat?: DateFormat
  weekStart?: WeekStart
}
