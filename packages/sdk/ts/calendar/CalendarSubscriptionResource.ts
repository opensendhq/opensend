import type { CalendarColor } from '@/ts/calendar/CalendarColor'
import type { CalendarSubscriptionError } from '@/ts/calendar/CalendarSubscriptionError'
import type { CalendarSubscriptionStatus } from '@/ts/calendar/CalendarSubscriptionStatus'

export type CalendarSubscriptionResource = {
    object: 'calendar_subscription'
    id: string
    name: string
    url: string
    color: CalendarColor
    status: CalendarSubscriptionStatus
    lastError: CalendarSubscriptionError | null
    eventCount: number
    lastSyncedAt: string | null
    lastFetchedAt: string | null
    createdAt: string
}