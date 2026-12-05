import type { AutomationStatsPoint } from '@/ts/automations/AutomationStatsPoint'
import type { AutomationStatsTotals } from '@/ts/automations/AutomationStatsTotals'
import type { AutomationStepStats } from '@/ts/automations/AutomationStepStats'

export type AutomationStatsResource = {
    object: 'automation_stats'
    automationId: string
    timezone: string
    since: string
    until: string
    totals: AutomationStatsTotals
    steps: Array<AutomationStepStats>
    series: Array<AutomationStatsPoint>
}