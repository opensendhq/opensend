import type { BookingPageSort } from '@/ts/bookings/BookingPageSort'
import type { BookingPageStatus } from '@/ts/bookings/BookingPageStatus'
import type { RequestScope } from '@/ts/core/RequestScope'

export type BookingPageListOptions = RequestScope & {
    q?: string
    status?: BookingPageStatus
    since?: Date | string
    until?: Date | string
    sort?: BookingPageSort
}