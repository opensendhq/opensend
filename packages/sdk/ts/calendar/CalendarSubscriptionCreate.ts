import type { CalendarColor } from '@/ts/calendar/CalendarColor'

export type CalendarSubscriptionCreate = {
    url: string
    name?: string
    color?: CalendarColor
}