import type { ConnectorScope } from '@/ts/connectors/ConnectorScope'
import type { ConnectorStatus } from '@/ts/connectors/ConnectorStatus'
import type { RequestScope } from '@/ts/core/RequestScope'

export type ConnectorListOptions = RequestScope & {
    scope?: ConnectorScope
    status?: ConnectorStatus
    app?: string
}