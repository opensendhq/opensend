import type { AutomationExitReason } from '@/ts/automations/AutomationExitReason'

export type AutomationExitedEventData = {
    automationId: string
    enrollmentId: string
    contactId: string
    reason: AutomationExitReason
    stepKey: string | null
    exitedAt: string
}