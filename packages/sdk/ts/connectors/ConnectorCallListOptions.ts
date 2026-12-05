import type { ConnectorScope } from '@/ts/connectors/ConnectorScope'
import type { ListOptions } from '@/ts/core/ListOptions'

export type ConnectorCallListOptions = ListOptions & {
    connectorId?: string
    scope?: ConnectorScope
}