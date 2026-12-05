import type { AutomationStatsTotals } from '@/ts/automations/AutomationStatsTotals'
import type { AutomationStatus } from '@/ts/automations/AutomationStatus'
import type { AutomationTriggerKind } from '@/ts/automations/AutomationTriggerKind'

export type AutomationAnalyticsRow = AutomationStatsTotals & {
    id: string
    name: string
    status: AutomationStatus
    triggerKind: AutomationTriggerKind | null
    timezone: string
}