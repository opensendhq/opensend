import type { BookingDateOverride } from '@/ts/bookings/BookingDateOverride'
import type { BookingTimeRange } from '@/ts/bookings/BookingTimeRange'

export type BookingAvailability = {
    timezone: string
    weekly: Array<Array<BookingTimeRange>>
    overrides: Array<BookingDateOverride>
}