import type { CalendarResponse } from '@/ts/calendar/CalendarResponse'

export type CalendarEventAnswer = {
    response: CalendarResponse
    respondingAs?: string
    proposedStart?: Date | string
    proposedEnd?: Date | string
}