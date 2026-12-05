import type { CalendarScopeOptions } from '@/ts/calendar/CalendarScopeOptions'

export type CalendarEventCancel = CalendarScopeOptions & {
    from?: string
}