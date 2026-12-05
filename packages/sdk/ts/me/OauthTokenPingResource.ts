import type { API_KEY_MODES, CredentialKinds } from '@/data/constants/Client'

import type { ApiScope } from '@/ts/common/ApiScope'

export type OauthTokenPingResource = {
    ok: true
    kind: CredentialKinds['OAUTH']
    keyId: null
    clientId: string
    mode: (typeof API_KEY_MODES)['LIVE']
    scopes: Array<ApiScope>
    roleId: null
    grantedScopes: Array<ApiScope>
    workspaceId: string
}