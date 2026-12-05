import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type MailboxInsightsOptions = RequestScope & {
    from?: Date | string
    to?: Date | string
    offsetMinutes?: number
    grain?: TrackingGrain
    address?: string
}