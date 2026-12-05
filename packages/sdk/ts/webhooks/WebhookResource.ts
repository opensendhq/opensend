import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'
import type { WebhookRetryPolicy } from '@/ts/webhooks/WebhookRetryPolicy'

export type WebhookResource = {
    object: 'webhook'
    id: string
    url: string
    description: string | null
    eventTypes: Array<WebhookEvent> | ['*']
    enabled: boolean
    disabledAt: string | null
    disabledReason: string | null
    consecutiveFailures: number
    addressAllowlist: Array<string>
    domainAllowlist: Array<string>
    includeContent: boolean
    includeRaw: boolean
    retryPolicy: WebhookRetryPolicy | (string & {})
    lastDeliveryAt: string | null
    previousSecretExpiresAt: string | null
    createdAt: string
}