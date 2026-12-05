import type { ListOptions } from '@/ts/core/ListOptions'

export type CalendarRangeOptions = ListOptions & {
    from: Date | string
    to: Date | string
    timezone?: string
    includeTeam?: boolean
    q?: string
    calendarIds?: Array<string>
}