import type { CalendarBusySpan } from '@/ts/calendar/CalendarBusySpan'
import type { CalendarFreeBusyPerson } from '@/ts/calendar/CalendarFreeBusyPerson'

export type CalendarFreeBusyResource = {
    object: 'calendar_free_busy'
    from: string
    to: string
    timezone: string
    people: Array<CalendarFreeBusyPerson>
    suggestions: Array<CalendarBusySpan>
}