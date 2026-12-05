import type { WebhookDeliveryStatus } from '@/ts/webhooks/WebhookDeliveryStatus'
import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'

export type WebhookReplayResource = {
    object: 'webhook_replay'
    id: string
    endpointId: string
    replayOf: string
    eventId: string
    eventType: WebhookEvent | (string & {})
    delivery: {
        status: WebhookDeliveryStatus | (string & {})
        responseCode: number | null
        durationMs: number | null
        error: string | null
    }
}