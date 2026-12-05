import type { CalendarAttendeeInput } from '@/ts/calendar/CalendarAttendeeInput'
import type { CalendarReminderInput } from '@/ts/calendar/CalendarReminderInput'
import type { CalendarTransparency } from '@/ts/calendar/CalendarTransparency'
import type { CalendarVisibility } from '@/ts/calendar/CalendarVisibility'

export type CalendarEventCreate = {
    summary: string
    start: Date | string
    end: Date | string
    description?: string
    location?: string
    url?: string
    meetingUrl?: string
    allDay?: boolean
    timezone?: string
    recurrence?: string
    attendees?: Array<CalendarAttendeeInput>
    reminders?: Array<CalendarReminderInput>
    transparency?: CalendarTransparency
    visibility?: CalendarVisibility
    sendInvites?: boolean
    from?: string
    calendarId?: string
}