import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'

export type WebhookPayload<T = Record<string, unknown>> = {
    id: string
    type: WebhookEvent | (string & {})
    createdAt: string
    data: T
}