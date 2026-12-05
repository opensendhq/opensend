import type { WebhookDeadLetterStatus } from '@/ts/webhooks/WebhookDeadLetterStatus'
import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'

export type WebhookDeadLetterResource = {
    object: 'webhook_dead_letter'
    id: string
    endpointId: string
    eventId: string
    eventType: WebhookEvent | (string & {})
    status: WebhookDeadLetterStatus | (string & {})
    attempts: number
    responseCode: number | null
    error: string | null
    deliveryId: string
    replayDeliveryId: string | null
    diedAt: string
    resolvedAt: string | null
    expiresAt: string
}