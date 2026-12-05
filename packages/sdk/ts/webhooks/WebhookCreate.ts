import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'
import type { WebhookRetryPolicy } from '@/ts/webhooks/WebhookRetryPolicy'

export type WebhookCreate = {
    url: string
    eventTypes?: Array<WebhookEvent>
    description?: string
    addressAllowlist?: Array<string>
    domainAllowlist?: Array<string>
    includeContent?: boolean
    includeRaw?: boolean
    retryPolicy?: WebhookRetryPolicy
}