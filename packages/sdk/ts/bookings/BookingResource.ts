import type { BookingActor } from '@/ts/bookings/BookingActor'
import type { BookingAnswer } from '@/ts/bookings/BookingAnswer'
import type { BookingGuest } from '@/ts/bookings/BookingGuest'
import type { BookingStatus } from '@/ts/bookings/BookingStatus'

export type BookingResource = {
    object: 'booking'
    id: string
    pageId: string
    pageName: string
    status: BookingStatus
    expired: boolean
    past: boolean
    start: string
    end: string
    durationMinutes: number
    guest: BookingGuest
    guests: Array<string>
    answers: Array<BookingAnswer>
    location: string
    eventId: string | null
    endedBy: BookingActor | null
    endReason: string | null
    rescheduleCount: number
    guestMailFailed: boolean
    createdAt: string
}