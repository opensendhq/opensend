import type { WebhookDeliveryListOptions } from '@/ts/webhooks/WebhookDeliveryListOptions'

export type WebhookWorkspaceDeliveryListOptions = WebhookDeliveryListOptions & {
    endpointIds?: Array<string>
}