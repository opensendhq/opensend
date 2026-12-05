import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type TemplateAnalyticsOptions = RequestScope & {
    days?: number
    minutes?: number
    since?: Date | string
    until?: Date | string
    grain?: TrackingGrain
    offsetMinutes?: number
}