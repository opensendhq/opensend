import type { ConnectorActionKind } from '@/ts/connectors/ConnectorActionKind'
import type { ConnectorCallSource } from '@/ts/connectors/ConnectorCallSource'
import type { ConnectorCallStatus } from '@/ts/connectors/ConnectorCallStatus'

export type ConnectorCallResource = {
    object: 'connector_call'
    id: string
    connectorId: string
    app: string
    appName: string
    action: string
    kind: ConnectorActionKind
    status: ConnectorCallStatus
    errorCode: string | null
    source: ConnectorCallSource
    durationMs: number
    at: string
}