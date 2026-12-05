import type { BookingQuestionKind } from '@/ts/bookings/BookingQuestionKind'

export type BookingAnswer = {
    id: string
    label: string
    kind: BookingQuestionKind
    value: string
}