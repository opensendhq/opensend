import type { ApiScope } from '@/ts/common/ApiScope'

export type ApiKeyPatch = {
    name?: string
    scopes?: Array<ApiScope>
    addressAllowlist?: Array<string>
    domainAllowlist?: Array<string>
    enabled?: boolean
    ipAllowlist?: Array<string>
}