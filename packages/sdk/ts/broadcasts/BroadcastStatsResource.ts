import type { BroadcastAbResult } from '@/ts/broadcasts/BroadcastAbResult'
import type { BroadcastClientRow } from '@/ts/broadcasts/BroadcastClientRow'
import type { BroadcastCountryRow } from '@/ts/broadcasts/BroadcastCountryRow'
import type { BroadcastLinkRow } from '@/ts/broadcasts/BroadcastLinkRow'
import type { BroadcastStatsWindow } from '@/ts/broadcasts/BroadcastStatsWindow'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type BroadcastStatsTotals = {
    recipients: number
    pending: number
    sent: number
    delivered: number
    bounced: number
    complained: number
    failed: number
    opened: number
    clicked: number
    unsubscribed: number
    opens: number
    clicks: number
}

export type BroadcastStatsBucket = {
    bucket: string
    delivered: number
    opened: number
    clicked: number
    unsubscribed: number
}

export type BroadcastStatsResource = {
    object: 'broadcast_stats'
    broadcastId: string
    grain: TrackingGrain
    totals: BroadcastStatsTotals
    window: BroadcastStatsWindow | null
    series: Array<BroadcastStatsBucket>
    links: Array<BroadcastLinkRow>
    clients: Array<BroadcastClientRow>
    countries: Array<BroadcastCountryRow>
    abTest: BroadcastAbResult | null
}