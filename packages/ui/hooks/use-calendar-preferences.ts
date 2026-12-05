import { useUiSettings } from '#ui/hooks/use-ui-settings'
import { useMemo } from 'react'
import type { CalendarPreferences, DateFormat, TimeFormat, WeekStart } from '#ui/types/types/hooks'
import { DAY_MONTH, LONG_DATE, SHORT_DATE } from '#ui/constants/hooks'
import { DATE_FORMATS, TIME_FORMATS, WEEK_STARTS } from '@repo/api/constants/settings'
import { browserTimezone, isKnownTimezone } from '#ui/lib/calendar-preferences'

export const useCalendarPreferences = (): CalendarPreferences => {
  const stored = useUiSettings()

  return useMemo(() => {
    const candidate = stored?.timezone?.trim()
    const timezone = candidate && isKnownTimezone(candidate) ? candidate : browserTimezone()

    const timeFormat: TimeFormat =
      stored?.timeFormat === TIME_FORMATS.H12 ? TIME_FORMATS.H12 : TIME_FORMATS.H24
    const dateFormat: DateFormat =
      stored?.dateFormat === DATE_FORMATS.MDY || stored?.dateFormat === DATE_FORMATS.YMD
        ? stored.dateFormat
        : DATE_FORMATS.DMY
    const weekStart: WeekStart =
      stored?.weekStart === WEEK_STARTS.SUNDAY ? WEEK_STARTS.SUNDAY : WEEK_STARTS.MONDAY

    return {
      timezone,
      timeFormat,
      dateFormat,
      weekStart,
      weekStartsOn: weekStart === WEEK_STARTS.SUNDAY ? 0 : 1,
      timePattern: timeFormat === TIME_FORMATS.H12 ? 'h:mm aa' : 'HH:mm',
      dayMonthPattern: DAY_MONTH[dateFormat],
      longDatePattern: LONG_DATE[dateFormat],
      shortDatePattern: SHORT_DATE[dateFormat],
    }
  }, [stored])
}
