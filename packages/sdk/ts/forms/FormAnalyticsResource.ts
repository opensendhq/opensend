import type { FormAnalyticsPoint } from '@/ts/forms/FormAnalyticsPoint'
import type { FormAnalyticsTotals } from '@/ts/forms/FormAnalyticsTotals'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type FormAnalyticsResource = {
    object: 'form_analytics'
    formId: string
    since: string
    until: string
    grain: TrackingGrain
    offsetMinutes: number
    totals: FormAnalyticsTotals
    series: Array<FormAnalyticsPoint>
}