import type { BookingActor } from '@/ts/bookings/BookingActor'
import type { BookingStatus } from '@/ts/bookings/BookingStatus'

export type BookingEventData = {
    bookingId: string
    pageId: string
    status: BookingStatus
    startAt: string
    endAt: string
    guestName: string
    guestEmail: string
    guestTimezone: string
    location: string | null
    rescheduleCount: number
    endedBy: BookingActor | null
    reason: string | null
    createdAt: string
    at: string
}