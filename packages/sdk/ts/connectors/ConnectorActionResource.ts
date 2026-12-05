import type { ConnectorActionKind } from '@/ts/connectors/ConnectorActionKind'

export type ConnectorActionResource = {
    object: 'connector_action'
    action: string
    name: string
    description: string
    kind: ConnectorActionKind
}