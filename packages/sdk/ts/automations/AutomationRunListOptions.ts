import type { ListOptions } from '@/ts/core/ListOptions'
import type { AutomationRunEvent } from '@/ts/automations/AutomationRunEvent'
import type { AutomationRunOutcome } from '@/ts/automations/AutomationRunOutcome'

export type AutomationRunListOptions = ListOptions & {
    event?: AutomationRunEvent
    stepKey?: string
    outcome?: AutomationRunOutcome
}