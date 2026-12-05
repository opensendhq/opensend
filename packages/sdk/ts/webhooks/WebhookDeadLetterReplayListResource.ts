import type { WebhookDeadLetterReplayResource } from '@/ts/webhooks/WebhookDeadLetterReplayResource'

export type WebhookDeadLetterReplayListResource = {
    object: 'list'
    data: Array<WebhookDeadLetterReplayResource>
    hasMore: boolean
}