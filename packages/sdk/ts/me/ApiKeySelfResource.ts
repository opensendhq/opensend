import type { CredentialKinds } from '@/data/constants/Client'

import type { ApiKeyMode } from '@/ts/common/ApiKeyMode'
import type { ApiScope } from '@/ts/common/ApiScope'

export type ApiKeySelfResource = {
    object: 'api_key'
    kind: CredentialKinds['API_KEY']
    id: string
    mode: ApiKeyMode
    scopes: Array<ApiScope>
    roleId: string | null
    grantedScopes: Array<ApiScope>
    workspaceId: string
    addressAllowlist: Array<string> | null
    domainAllowlist: Array<string> | null
}