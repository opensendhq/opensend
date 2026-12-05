export type BookingRules = {
    noticeMinutes: number
    horizonDays: number
    intervalMinutes: number | null
    bufferBeforeMinutes: number
    bufferAfterMinutes: number
    dailyLimit: number | null
}