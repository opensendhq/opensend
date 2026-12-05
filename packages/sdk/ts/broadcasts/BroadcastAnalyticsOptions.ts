import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type BroadcastAnalyticsOptions = RequestScope & {
    broadcastIds?: Array<string>
    days?: number
    minutes?: number
    grain?: TrackingGrain
    offsetMinutes?: number
    since?: Date | string
    until?: Date | string
}