import type { AutomationWebhookContact } from '@/ts/webhooks/AutomationWebhookContact'

export type AutomationWebhookEventData = {
    automationId: string
    enrollmentId: string
    stepKey: string
    stepName: string | null
    contact: AutomationWebhookContact
    data: Record<string, unknown> | null
}