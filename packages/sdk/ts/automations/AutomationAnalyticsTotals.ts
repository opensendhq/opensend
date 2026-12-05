import type { AutomationStatsTotals } from '@/ts/automations/AutomationStatsTotals'

export type AutomationAnalyticsTotals = AutomationStatsTotals & {
    automations: number
    live: number
}