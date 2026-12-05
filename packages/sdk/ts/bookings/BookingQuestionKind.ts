import type { BookingQuestionKinds } from '@/data/constants/Bookings'

export type BookingQuestionKind = BookingQuestionKinds[keyof BookingQuestionKinds]