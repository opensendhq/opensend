import type { WebhookRoutedSource } from '@/ts/webhooks/WebhookRoutedSource'

export type WebhookRoutedBy = {
    kind: WebhookRoutedSource
    id: string
}