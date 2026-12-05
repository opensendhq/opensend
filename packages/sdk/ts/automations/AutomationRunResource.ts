import type { AutomationEnrollmentContact } from '@/ts/automations/AutomationEnrollmentContact'
import type { AutomationEnrollmentSource } from '@/ts/automations/AutomationEnrollmentSource'
import type { AutomationExitReason } from '@/ts/automations/AutomationExitReason'
import type { AutomationRunEvent } from '@/ts/automations/AutomationRunEvent'
import type { AutomationRunOutcome } from '@/ts/automations/AutomationRunOutcome'
import type { AutomationStepKind } from '@/ts/automations/AutomationStepKind'

export type AutomationRunResource = {
    object: 'automation_run'
    id: string
    automationId: string
    enrollmentId: string
    contact: AutomationEnrollmentContact
    event: AutomationRunEvent
    stepKey: string | null
    kind: AutomationStepKind | null
    outcome: AutomationRunOutcome | null
    source: AutomationEnrollmentSource | null
    exitReason: AutomationExitReason | null
    emailId: string | null
    detail: string | null
    at: string
}