import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type SendingAnalyticsResource = {
    object: 'sending_analytics'
    since: string
    until: string
    grain: TrackingGrain
    offsetMinutes: number
    timeZone: string | null
    totals: {
        sends: number
        testSends: number
        recipients: number
        delivered: number
        failed: number
        bounced: number
        complained: number
        uncertain: number
        pending: number
    }
    days: Array<{ day: string, sent: number, delivered: number, failed: number, bounced: number, complained: number }>
    statuses: Array<{ label: string, count: number }>
    sources: Array<{ label: string, count: number }>
    streams: Array<{ label: string, count: number }>
    senders: Array<{ label: string, count: number }>
    suppressed: Array<{ label: string, count: number }>
}