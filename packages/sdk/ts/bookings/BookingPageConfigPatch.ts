import type { BookingAppearancePatch } from '@/ts/bookings/BookingAppearancePatch'
import type { BookingAvailability } from '@/ts/bookings/BookingAvailability'
import type { BookingBusySources } from '@/ts/bookings/BookingBusySources'
import type { BookingGuestChanges } from '@/ts/bookings/BookingGuestChanges'
import type { BookingLocation } from '@/ts/bookings/BookingLocation'
import type { BookingQuestion } from '@/ts/bookings/BookingQuestion'
import type { BookingReminders } from '@/ts/bookings/BookingReminders'
import type { BookingRules } from '@/ts/bookings/BookingRules'
import type { BookingSeo } from '@/ts/bookings/BookingSeo'

export type BookingPageConfigPatch = {
    description?: string
    hostName?: string
    durations?: Array<number>
    location?: Partial<BookingLocation>
    availability?: Partial<BookingAvailability>
    rules?: Partial<BookingRules>
    approval?: boolean
    fromEmail?: string
    notifyHost?: boolean
    questions?: Array<BookingQuestion>
    confirmation?: string
    redirectUrl?: string
    appearance?: BookingAppearancePatch
    guestChanges?: Partial<BookingGuestChanges>
    busy?: Partial<BookingBusySources>
    seo?: Partial<BookingSeo>
    extraGuests?: number
    reminders?: Partial<BookingReminders>
}