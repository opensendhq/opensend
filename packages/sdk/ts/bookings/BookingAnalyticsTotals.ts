export type BookingAnalyticsTotals = {
    booked: number
    confirmed: number
    pending: number
    expired: number
    declined: number
    cancelled: number
    cancelledByGuest: number
    cancelledByHost: number
    rescheduled: number
    minutesBooked: number
    cancellationRate: number | null
}