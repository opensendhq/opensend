export type BookingTimesResource = {
    object: 'booking_times'
    pageId: string
    timezone: string
    durationMinutes: number
    times: Array<string>
}