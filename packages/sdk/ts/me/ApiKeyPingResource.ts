import type { CredentialKinds } from '@/data/constants/Client'

import type { ApiKeyMode } from '@/ts/common/ApiKeyMode'
import type { ApiScope } from '@/ts/common/ApiScope'

export type ApiKeyPingResource = {
    ok: true
    kind: CredentialKinds['API_KEY']
    keyId: string
    mode: ApiKeyMode
    scopes: Array<ApiScope>
    roleId: string | null
    grantedScopes: Array<ApiScope>
    workspaceId: string
}