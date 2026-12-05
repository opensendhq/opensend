import type { ConnectorAccess } from '@/ts/connectors/ConnectorAccess'
import type { ConnectorFailure } from '@/ts/connectors/ConnectorFailure'
import type { ConnectorPauseReason } from '@/ts/connectors/ConnectorPauseReason'
import type { ConnectorScope } from '@/ts/connectors/ConnectorScope'
import type { ConnectorStatus } from '@/ts/connectors/ConnectorStatus'

export type ConnectorResource = {
    object: 'connector'
    id: string
    scope: ConnectorScope
    app: string
    appName: string
    appLogo: string | null
    label: string | null
    status: ConnectorStatus
    failure: ConnectorFailure | null
    pausedReason: ConnectorPauseReason | null
    access: ConnectorAccess
    connectedAt: string | null
    lastUsedAt: string | null
    createdAt: string
    updatedAt: string
}