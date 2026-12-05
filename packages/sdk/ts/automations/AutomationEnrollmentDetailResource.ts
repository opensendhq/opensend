import type { AutomationEnrollmentResource } from '@/ts/automations/AutomationEnrollmentResource'
import type { AutomationStepRun } from '@/ts/automations/AutomationStepRun'

export type AutomationEnrollmentDetailResource = AutomationEnrollmentResource & {
    runs: Array<AutomationStepRun>
}