import type { CalendarFeedMode } from '@/ts/calendar/CalendarFeedMode'

export type CalendarFeedResource = {
    object: 'calendar_feed'
    id: string
    name: string
    mode: CalendarFeedMode
    calendarId: string | null
    url: string
    webcalUrl: string
    readCount: number
    lastReadAt: string | null
    createdAt: string
}