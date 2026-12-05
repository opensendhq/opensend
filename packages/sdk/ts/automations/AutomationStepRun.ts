import type { AutomationRunOutcome } from '@/ts/automations/AutomationRunOutcome'
import type { AutomationStepKind } from '@/ts/automations/AutomationStepKind'

export type AutomationStepRun = {
    id: string
    stepKey: string
    kind: AutomationStepKind
    outcome: AutomationRunOutcome
    emailId: string | null
    detail: string | null
    createdAt: string
}