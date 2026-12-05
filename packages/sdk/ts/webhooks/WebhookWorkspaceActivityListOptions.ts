import type { WebhookActivityListOptions } from '@/ts/webhooks/WebhookActivityListOptions'

export type WebhookWorkspaceActivityListOptions = WebhookActivityListOptions & {
    endpointIds?: Array<string>
}