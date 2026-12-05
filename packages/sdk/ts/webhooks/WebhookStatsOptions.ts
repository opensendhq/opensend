import type { LogWindow } from '@/ts/common/LogWindow'
import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type WebhookStatsOptions = RequestScope & LogWindow & {
    endpointIds?: Array<string>
    grain?: TrackingGrain
    offsetMinutes?: number
}