import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type SendingAnalyticsOptions = RequestScope & {
    days?: number
    minutes?: number
    offsetMinutes?: number
    grain?: TrackingGrain
    address?: string
    since?: Date | string
    until?: Date | string
    recipient?: string
    tag?: string
    tags?: string | Array<string>
    timeZone?: string
}