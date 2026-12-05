import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type WebhookStatsResource = {
    object: 'webhook_stats'
    since: string
    until: string
    grain: TrackingGrain
    endpointIds: Array<string>
    totals: { attempts: number, delivered: number, failed: number, medianDurationMs: number | null }
    buckets: Array<{ bucket: string, delivered: number, failed: number }>
    events: Array<{ id: string, count: number }>
    codes: Array<{ id: string, count: number }>
}