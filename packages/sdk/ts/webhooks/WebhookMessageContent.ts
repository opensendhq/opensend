import type { WebhookContentAttachment } from '@/ts/webhooks/WebhookContentAttachment'

export type WebhookMessageContent = {
    text: string | null
    html: string | null
    truncated: boolean
    attachments: Array<WebhookContentAttachment>
}