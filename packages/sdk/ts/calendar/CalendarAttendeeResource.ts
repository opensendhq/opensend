export type CalendarAttendeeResource = {
    object: 'calendar_attendee'
    email: string
    name: string | null
    partstat: string
    role: string
    rsvp: boolean
    cutype: string | null
    respondedAt: string | null
    proposedStart: string | null
    proposedEnd: string | null
}