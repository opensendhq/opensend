import type { CalendarColor } from '@/ts/calendar/CalendarColor'
import type { CalendarKind } from '@/ts/calendar/CalendarKind'

export type CalendarCreate = {
    name: string
    kind?: CalendarKind
    color?: CalendarColor
    description?: string | null
}