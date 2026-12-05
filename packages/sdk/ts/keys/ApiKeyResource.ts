import type { ApiKeyMode } from '@/ts/common/ApiKeyMode'
import type { ApiScope } from '@/ts/common/ApiScope'
import type { AuditActorResource } from '@/ts/common/AuditActorResource'
import type { ApiKeyEventType } from '@/ts/keys/ApiKeyEventType'
import type { ApiKeyStatus } from '@/ts/keys/ApiKeyStatus'

export type ApiKeyResource = {
    object: 'api_key'
    id: string
    name: string
    mode: ApiKeyMode
    maskedKey: string
    keyLast4: string
    status: ApiKeyStatus
    scopes: Array<ApiScope>
    roleId: string | null
    roleName: string | null
    addressAllowlist: Array<string> | null
    domainAllowlist: Array<string> | null
    ipAllowlist: Array<string> | null
    expiresAt: string | null
    lastUsedAt: string | null
    totalUses: number
    rotatedAt: string | null
    rotationCount: number
    deactivatedAt: string | null
    revokedAt: string | null
    revokedReason: string | null
    createdAt: string
    createdBy: AuditActorResource | null
    updatedAt: string
    updatedBy: AuditActorResource | null
    lastChangeAt: string | null
    lastChangeType: ApiKeyEventType | (string & {}) | null
}