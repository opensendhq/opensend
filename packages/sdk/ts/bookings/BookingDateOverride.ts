import type { BookingTimeRange } from '@/ts/bookings/BookingTimeRange'

export type BookingDateOverride = {
    date: string
    ranges: Array<BookingTimeRange>
}