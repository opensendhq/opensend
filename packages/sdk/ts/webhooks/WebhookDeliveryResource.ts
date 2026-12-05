import type { WebhookDeliveryStatus } from '@/ts/webhooks/WebhookDeliveryStatus'
import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'

export type WebhookDeliveryResource = {
    object: 'webhook_delivery'
    id: string
    endpointId: string
    eventType: WebhookEvent | (string & {})
    eventId: string | null
    status: WebhookDeliveryStatus | (string & {})
    responseCode: number | null
    durationMs: number | null
    attempt: number | null
    maxAttempts: number | null
    error: string | null
    createdAt: string
    nextAttemptAt: string | null
}