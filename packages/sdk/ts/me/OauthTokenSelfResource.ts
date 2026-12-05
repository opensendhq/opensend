import type { API_KEY_MODES, CredentialKinds } from '@/data/constants/Client'

import type { ApiScope } from '@/ts/common/ApiScope'

export type OauthTokenSelfResource = {
    object: 'oauth_token'
    kind: CredentialKinds['OAUTH']
    id: null
    clientId: string
    mode: (typeof API_KEY_MODES)['LIVE']
    scopes: Array<ApiScope>
    roleId: null
    grantedScopes: Array<ApiScope>
    workspaceId: string
    addressAllowlist: Array<string> | null
    domainAllowlist: Array<string> | null
    expiresAt: string | null
}