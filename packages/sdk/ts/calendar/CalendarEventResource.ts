import type { CalendarAttendeeResource } from '@/ts/calendar/CalendarAttendeeResource'

export type CalendarEventResource = {
    object: 'calendar_event'
    id: string
    uid: string
    sequence: number
    summary: string | null
    description: string | null
    location: string | null
    url: string | null
    meetingUrl: string | null
    start: string
    end: string
    allDay: boolean
    timezone: string | null
    recurrence: string | null
    exdates: Array<string>
    rdates: Array<string>
    recurrenceId: string | null
    subscriptionId: string | null
    calendarId: string | null
    status: string
    transparency: string
    visibility: string
    organizer: { email: string, name: string | null } | null
    isOrganizer: boolean
    hidden?: boolean
    source: string
    messageId: string | null
    threadId: string | null
    alarms: Array<{ minutesBefore: number, action: string }>
    attendees: Array<CalendarAttendeeResource>
    createdAt: string
    updatedAt: string
}