import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type BroadcastStatsOptions = RequestScope & {
    grain?: TrackingGrain
    offsetMinutes?: number
    days?: number
    minutes?: number
    since?: Date | string
    until?: Date | string
}