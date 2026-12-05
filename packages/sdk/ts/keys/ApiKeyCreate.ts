import type { ApiScope } from '@/ts/common/ApiScope'

export type ApiKeyCreate = {
    name: string
    scopes?: Array<ApiScope>
    roleId?: string | null
    addressAllowlist?: Array<string>
    domainAllowlist?: Array<string>
    expiresInMinutes?: number
    ipAllowlist?: Array<string>
    workspaceId?: string
}