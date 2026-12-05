import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'

export type WebhookCatalogueResource = {
    object: 'webhook_catalogue'
    events: Array<{ id: WebhookEvent, label: string }>
    maxEndpoints: number | null
    maxAddresses: number
    maxDomains: number
}