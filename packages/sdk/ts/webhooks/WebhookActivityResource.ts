import type { AuditActorResource } from '@/ts/common/AuditActorResource'
import type { WebhookChangeType } from '@/ts/webhooks/WebhookChangeType'

export type WebhookActivityResource = {
    object: 'webhook_event'
    id: string
    endpointId: string
    endpointLabel: string
    type: WebhookChangeType | (string & {})
    createdAt: string
    actor: AuditActorResource | null
    detail: Record<string, unknown>
}