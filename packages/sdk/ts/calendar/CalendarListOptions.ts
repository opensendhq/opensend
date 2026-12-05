import type { CalendarKind } from '@/ts/calendar/CalendarKind'
import type { RequestScope } from '@/ts/core/RequestScope'

export type CalendarListOptions = RequestScope & {
    kind?: CalendarKind
}