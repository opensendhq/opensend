export type CalendarOccurrenceResource = {
    object: 'calendar_occurrence'
    eventId: string
    uid: string
    start: string
    end: string
    allDay: boolean
    summary: string | null
    location: string | null
    meetingUrl: string | null
    status: string
    transparency: string
    isOrganizer: boolean
    organizerEmail: string | null
    recurring: boolean
    myPartstat: string | null
    attendeeCount: number
    subscriptionId: string | null
    calendarId: string | null
}