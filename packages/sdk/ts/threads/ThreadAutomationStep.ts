import type { AutomationRunOutcome } from '@/ts/automations/AutomationRunOutcome'
import type { AutomationStep } from '@/ts/automations/AutomationStep'
import type { AutomationStepKind } from '@/ts/automations/AutomationStepKind'

export type ThreadAutomationStep = {
    id: string
    stepKey: string
    kind: AutomationStepKind
    outcome: AutomationRunOutcome
    emailId: string | null
    detail: string | null
    at: string
    step: AutomationStep | null
}