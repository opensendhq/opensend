import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type AudienceGrowthOptions = RequestScope & {
    audienceIds?: Array<string>
    days?: number
    minutes?: number
    grain?: TrackingGrain
    offsetMinutes?: number
    since?: Date | string
    until?: Date | string
}