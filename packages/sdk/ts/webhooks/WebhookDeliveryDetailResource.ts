import type { WebhookDeliveryAttempt } from '@/ts/webhooks/WebhookDeliveryAttempt'
import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'
import type { WebhookPayload } from '@/ts/webhooks/WebhookPayload'
import type { WebhookReplayRefusal } from '@/ts/webhooks/WebhookReplayRefusal'

export type WebhookDeliveryDetailResource = WebhookDeliveryAttempt & {
    object: 'webhook_delivery'
    endpointId: string
    eventType: WebhookEvent | (string & {})
    eventId: string | null
    nextAttemptAt: string | null
    payload: WebhookPayload | null
    responseBody: string | null
    attempts: Array<WebhookDeliveryAttempt>
    replayRefusal: WebhookReplayRefusal | null
}