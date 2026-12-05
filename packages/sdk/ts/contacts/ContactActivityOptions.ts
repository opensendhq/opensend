import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type ContactActivityOptions = RequestScope & {
    minutes?: number
    grain?: TrackingGrain
    offsetMinutes?: number
    from?: Date | string
    to?: Date | string
}