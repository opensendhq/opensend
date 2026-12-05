import type { CalendarBusySpan } from '@/ts/calendar/CalendarBusySpan'

export type CalendarFreeBusyPerson = {
    email: string
    known: boolean
    busy: Array<CalendarBusySpan>
}