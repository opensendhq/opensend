import type { ConnectorAccess } from '@/ts/connectors/ConnectorAccess'
import type { ConnectorFailure } from '@/ts/connectors/ConnectorFailure'
import type { ConnectorScope } from '@/ts/connectors/ConnectorScope'

export type ConnectorEventData = {
    id: string
    app: string
    appName: string
    scope: ConnectorScope
    access: ConnectorAccess
    connectedAt?: string
    disconnectedAt?: string
    reason?: ConnectorFailure
    at?: string
}