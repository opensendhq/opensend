import type { WebhookAttachment } from '@/ts/webhooks/WebhookAttachment'
import type { WebhookEncryption } from '@/ts/webhooks/WebhookEncryption'
import type { WebhookMessageContent } from '@/ts/webhooks/WebhookMessageContent'
import type { WebhookMessageRaw } from '@/ts/webhooks/WebhookMessageRaw'
import type { WebhookRuleRun } from '@/ts/webhooks/WebhookRuleRun'

export type EmailReceivedEventData = {
    emailId: string
    threadId: string
    messageId: string
    from: string
    fromName: string | null
    date: string
    subject: string
    to: string
    attachments: Array<WebhookAttachment>
    tags: Record<string, string>
    spam: boolean
    promptInjection: boolean
    muted?: boolean
    encryption: WebhookEncryption | null
    rules?: WebhookRuleRun
    content?: WebhookMessageContent
    raw?: WebhookMessageRaw
    tap?: boolean
}