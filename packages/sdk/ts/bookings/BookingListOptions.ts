import type { BookingView } from '@/ts/bookings/BookingView'
import type { ListOptions } from '@/ts/core/ListOptions'

export type BookingListOptions = ListOptions & {
    view?: BookingView
    pageId?: string
    pageIds?: Array<string>
    q?: string
    from?: Date | string
    to?: Date | string
}