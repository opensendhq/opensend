import type { BookingAnalyticsPageRow } from '@/ts/bookings/BookingAnalyticsPageRow'
import type { BookingAnalyticsUpcoming } from '@/ts/bookings/BookingAnalyticsUpcoming'
import type { BookingAnalyticsWeekday } from '@/ts/bookings/BookingAnalyticsWeekday'
import type { BookingAnalyticsTotals } from '@/ts/bookings/BookingAnalyticsTotals'
import type { BookingAnalyticsPoint } from '@/ts/bookings/BookingAnalyticsPoint'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type BookingAnalyticsResource = {
    object: 'booking_analytics'
    pageId: string | null
    pageIds: Array<string>
    since: string
    until: string
    grain: TrackingGrain
    offsetMinutes: number
    totals: BookingAnalyticsTotals
    upcoming: BookingAnalyticsUpcoming
    series: Array<BookingAnalyticsPoint>
    pages: Array<BookingAnalyticsPageRow>
    weekdays: Array<BookingAnalyticsWeekday>
}