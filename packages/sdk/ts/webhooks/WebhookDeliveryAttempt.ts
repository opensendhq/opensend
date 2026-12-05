import type { WebhookDeliveryStatus } from '@/ts/webhooks/WebhookDeliveryStatus'

export type WebhookDeliveryAttempt = {
    id: string
    attempt: number | null
    maxAttempts: number | null
    status: WebhookDeliveryStatus | (string & {})
    responseCode: number | null
    durationMs: number | null
    error: string | null
    createdAt: string
}