import type { BookingStatuses } from '@/data/constants/Bookings'

export type BookingStatus = BookingStatuses[keyof BookingStatuses]