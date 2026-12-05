import type { LogWindow } from '@/ts/common/LogWindow'
import type { RequestScope } from '@/ts/core/RequestScope'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type RuleStatsOptions = RequestScope & LogWindow & {
    ruleIds?: Array<string>
    grain?: TrackingGrain
    offsetMinutes?: number
}