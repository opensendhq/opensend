import type { CalendarColor } from '@/ts/calendar/CalendarColor'

export type CalendarPatch = {
    name?: string
    color?: CalendarColor
    description?: string | null
    position?: number
    isDefault?: boolean
}