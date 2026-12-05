import type { RequestScope } from '@/ts/core/RequestScope'

export type CalendarFreeBusyOptions = RequestScope & {
    emails: Array<string>
    from: Date | string
    to: Date | string
    timezone?: string
    durationMinutes?: number
}