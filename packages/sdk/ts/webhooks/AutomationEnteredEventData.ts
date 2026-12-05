import type { AutomationEnrollmentSource } from '@/ts/automations/AutomationEnrollmentSource'

export type AutomationEnteredEventData = {
    automationId: string
    enrollmentId: string
    contactId: string
    source: AutomationEnrollmentSource
    enteredAt: string
}