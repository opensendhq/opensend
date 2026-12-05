import type { BroadcastAnalyticsBucket } from '@/ts/broadcasts/BroadcastAnalyticsBucket'
import type { BroadcastAnalyticsRow } from '@/ts/broadcasts/BroadcastAnalyticsRow'
import type { BroadcastAnalyticsTotals } from '@/ts/broadcasts/BroadcastAnalyticsTotals'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type BroadcastAnalyticsResource = {
    object: 'broadcast_analytics'
    since: string
    until: string
    grain: TrackingGrain
    offsetMinutes: number
    broadcastIds: Array<string>
    totals: BroadcastAnalyticsTotals
    series: Array<BroadcastAnalyticsBucket>
    broadcasts: Array<BroadcastAnalyticsRow>
}