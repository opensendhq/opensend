import type { WebhookEvents } from '@/data/constants/Webhooks'
import type { WebhookEventDataMap } from '@/ts/webhooks/WebhookEventDataMap'

export type WebhookEventPayload = {
    [Key in keyof WebhookEvents]: {
        id: string
        type: WebhookEvents[Key]
        createdAt: string
        data: WebhookEventDataMap[Key]
    }
}[keyof WebhookEvents]