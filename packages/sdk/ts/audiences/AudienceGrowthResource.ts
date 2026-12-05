import type { AudienceGrowthSeries } from '@/ts/audiences/AudienceGrowthSeries'
import type { AudienceGrowthTotals } from '@/ts/audiences/AudienceGrowthTotals'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type AudienceGrowthResource = {
    object: 'audience_growth'
    since: string
    until: string
    grain: TrackingGrain
    offsetMinutes: number
    totals: AudienceGrowthTotals
    series: Array<AudienceGrowthSeries>
}