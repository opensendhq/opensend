import type { BookingPageConfigPatch } from '@/ts/bookings/BookingPageConfigPatch'

export type BookingPageCreate = {
    name: string
    slug?: string
    timezone?: string
    config?: BookingPageConfigPatch
}