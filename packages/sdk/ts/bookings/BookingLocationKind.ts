import type { BookingLocationKinds } from '@/data/constants/Bookings'

export type BookingLocationKind = BookingLocationKinds[keyof BookingLocationKinds]