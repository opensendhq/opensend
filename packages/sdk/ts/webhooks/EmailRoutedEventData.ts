import type { WebhookMessageContent } from '@/ts/webhooks/WebhookMessageContent'
import type { WebhookMessageRaw } from '@/ts/webhooks/WebhookMessageRaw'
import type { WebhookRoutedBy } from '@/ts/webhooks/WebhookRoutedBy'
import type { WebhookRoutedVerdicts } from '@/ts/webhooks/WebhookRoutedVerdicts'

export type EmailRoutedEventData = {
    routedMessageId: string
    messageId: string
    from: string
    fromName: string | null
    date: string
    subject: string
    to: string
    recipient: string
    envelopeFrom: string | null
    receivedAt: string
    size: number
    spam: boolean
    verdicts: WebhookRoutedVerdicts
    tags: Record<string, string>
    routedBy: WebhookRoutedBy
    content?: WebhookMessageContent
    raw?: WebhookMessageRaw
}