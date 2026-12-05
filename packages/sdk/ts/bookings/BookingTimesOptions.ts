import type { RequestScope } from '@/ts/core/RequestScope'

export type BookingTimesOptions = RequestScope & {
    from?: Date | string
    to?: Date | string
    durationMinutes?: number
    bookingId?: string
}