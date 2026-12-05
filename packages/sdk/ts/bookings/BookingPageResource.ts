import type { BookingAway } from '@/ts/bookings/BookingAway'
import type { BookingPageConfig } from '@/ts/bookings/BookingPageConfig'
import type { BookingPageCounts } from '@/ts/bookings/BookingPageCounts'
import type { BookingPageProblem } from '@/ts/bookings/BookingPageProblem'
import type { BookingPageStatus } from '@/ts/bookings/BookingPageStatus'

export type BookingPageResource = {
    object: 'booking_page'
    id: string
    slug: string
    name: string
    status: BookingPageStatus
    url: string
    problem: BookingPageProblem | null
    config: BookingPageConfig
    counts: BookingPageCounts
    away: Array<BookingAway>
    createdAt: string
    updatedAt: string
}