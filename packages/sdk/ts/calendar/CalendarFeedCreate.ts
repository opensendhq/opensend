import type { CalendarFeedMode } from '@/ts/calendar/CalendarFeedMode'

export type CalendarFeedCreate = {
    name: string
    mode: CalendarFeedMode
    calendarId?: string
}