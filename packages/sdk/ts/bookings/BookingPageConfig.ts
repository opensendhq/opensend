import type { BookingAppearance } from '@/ts/bookings/BookingAppearance'
import type { BookingAvailability } from '@/ts/bookings/BookingAvailability'
import type { BookingBusySources } from '@/ts/bookings/BookingBusySources'
import type { BookingGuestChanges } from '@/ts/bookings/BookingGuestChanges'
import type { BookingLocation } from '@/ts/bookings/BookingLocation'
import type { BookingQuestion } from '@/ts/bookings/BookingQuestion'
import type { BookingReminders } from '@/ts/bookings/BookingReminders'
import type { BookingRules } from '@/ts/bookings/BookingRules'
import type { BookingSeo } from '@/ts/bookings/BookingSeo'

export type BookingPageConfig = {
    description: string
    hostName: string
    durations: Array<number>
    location: BookingLocation
    availability: BookingAvailability
    rules: BookingRules
    approval: boolean
    fromEmail: string
    notifyHost: boolean
    questions: Array<BookingQuestion>
    confirmation: string
    redirectUrl: string
    appearance: BookingAppearance
    guestChanges: BookingGuestChanges
    busy: BookingBusySources
    seo: BookingSeo
    extraGuests: number
    reminders: BookingReminders
}