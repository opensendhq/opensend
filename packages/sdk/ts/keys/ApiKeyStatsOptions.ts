import type { LogWindow } from '@/ts/common/LogWindow'
import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type ApiKeyStatsOptions = RequestScope & LogWindow & {
    keyIds?: Array<string>
    grain?: TrackingGrain
    offsetMinutes?: number
}