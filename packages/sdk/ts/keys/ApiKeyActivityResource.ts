import type { AuditActorResource } from '@/ts/common/AuditActorResource'
import type { ApiKeyEventType } from '@/ts/keys/ApiKeyEventType'

export type ApiKeyActivityResource = {
    object: 'api_key_event'
    id: string
    keyId: string
    keyName: string
    type: ApiKeyEventType | (string & {})
    createdAt: string
    actor: AuditActorResource | null
    detail: Record<string, unknown>
}