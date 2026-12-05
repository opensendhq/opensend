import type { BookingQuestionKind } from '@/ts/bookings/BookingQuestionKind'

export type BookingQuestion = {
    id: string
    kind: BookingQuestionKind
    label: string
    required: boolean
    options: Array<string>
    placeholder?: string
}