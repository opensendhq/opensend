import type { AutomationEnrollmentContact } from '@/ts/automations/AutomationEnrollmentContact'
import type { AutomationEnrollmentSource } from '@/ts/automations/AutomationEnrollmentSource'
import type { AutomationEnrollmentStatus } from '@/ts/automations/AutomationEnrollmentStatus'
import type { AutomationExitReason } from '@/ts/automations/AutomationExitReason'
import type { AutomationHoldReason } from '@/ts/automations/AutomationHoldReason'

export type AutomationEnrollmentResource = {
    object: 'automation_enrollment'
    id: string
    automationId: string
    version: number | null
    contact: AutomationEnrollmentContact
    status: AutomationEnrollmentStatus
    source: AutomationEnrollmentSource
    stepKey: string | null
    waiting: boolean
    waitingForEvent: string | null
    waitingForReply: boolean
    heldFor: AutomationHoldReason | null
    nextRunAt: string | null
    exitReason: AutomationExitReason | null
    lastError: string | null
    startedAt: string
    finishedAt: string | null
    updatedAt: string
}