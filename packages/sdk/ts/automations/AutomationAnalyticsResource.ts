import type { AutomationAnalyticsPoint } from '@/ts/automations/AutomationAnalyticsPoint'
import type { AutomationAnalyticsRow } from '@/ts/automations/AutomationAnalyticsRow'
import type { AutomationAnalyticsTotals } from '@/ts/automations/AutomationAnalyticsTotals'

export type AutomationAnalyticsResource = {
    object: 'automation_analytics'
    since: string
    until: string
    totals: AutomationAnalyticsTotals
    series: Array<AutomationAnalyticsPoint>
    automations: Array<AutomationAnalyticsRow>
}