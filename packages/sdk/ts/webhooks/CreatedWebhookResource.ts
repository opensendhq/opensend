import type { WebhookResource } from '@/ts/webhooks/WebhookResource'

export type CreatedWebhookResource = WebhookResource & {
    secret: string
}