import type { ConnectorActionKind } from '@/ts/connectors/ConnectorActionKind'

export type ConnectorRunResource = {
    object: 'connector_run'
    connectorId: string
    app: string
    action: string
    kind: ConnectorActionKind
    ok: boolean
    data: unknown
    error: string | null
    truncated: boolean
}