import type { ConnectorScope } from '@/ts/connectors/ConnectorScope'

export type DeletedConnectorResource = {
    object: 'connector'
    id: string
    scope: ConnectorScope
    app: string
    deleted: true
}