import type { BookingLocationKind } from '@/ts/bookings/BookingLocationKind'

export type BookingLocation = {
    kind: BookingLocationKind
    value: string
}