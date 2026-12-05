import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type ApiKeyStatsResource = {
    object: 'api_key_stats'
    since: string
    until: string
    grain: TrackingGrain
    keyIds: Array<string>
    sends: {
        days: Array<{ day: string, sent: number, delivered: number, failed: number, bounced: number, complained: number }>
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
        statuses: Array<{ label: string, count: number }>
        sources: Array<{ label: string, count: number }>
        senders: Array<{ label: string, count: number }>
        suppressed: Array<{ label: string, count: number }>
    }
    rejected: Array<{ bucket: string, count: number }>
    requests: Array<{ bucket: string, count: number, failed: number }>
    routes: Array<{ label: string, count: number, failed: number, medianMs: number }>
    codes: Array<{ label: string, count: number }>
}