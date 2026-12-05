import type { ConnectedAppGrant } from '@/ts/account/ConnectedAppGrant'
import type { ConnectedAppKind } from '@/ts/account/ConnectedAppKind'
import type { ConnectedAppStatus } from '@/ts/account/ConnectedAppStatus'

export type ConnectedAppResource = {
    object: 'connected_app'
    clientId: string
    name: string | null
    kind: ConnectedAppKind
    cliDevice: string | null
    current: boolean
    registeredByAccount: boolean
    redirectUris: Array<string>
    connectedAt: string | null
    accessUntil: string | null
    tokenCount: number
    status: ConnectedAppStatus
    usablePermissions: number | null
    elevatedUntil: string | null
    grant: ConnectedAppGrant | null
}