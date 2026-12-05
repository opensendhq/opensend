import type { BookingPageConfigPatch } from '@/ts/bookings/BookingPageConfigPatch'
import type { BookingPageStatus } from '@/ts/bookings/BookingPageStatus'

export type BookingPagePatch = {
    name?: string
    slug?: string
    status?: BookingPageStatus
    config?: BookingPageConfigPatch
}