import type { WebhookDeadLetterReplayOutcome } from '@/ts/webhooks/WebhookDeadLetterReplayOutcome'
import type { WebhookDeliveryStatus } from '@/ts/webhooks/WebhookDeliveryStatus'

export type WebhookDeadLetterReplayResource = {
    object: 'webhook_dead_letter_replay'
    id: string
    outcome: WebhookDeadLetterReplayOutcome | (string & {})
    deliveryId: string | null
    delivery: {
        status: WebhookDeliveryStatus | (string & {})
        responseCode: number | null
        durationMs: number | null
        error: string | null
    } | null
    refusal: {
        code: string
        message: string
    } | null
}