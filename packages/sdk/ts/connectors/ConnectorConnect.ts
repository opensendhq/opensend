import type { ConnectorAccess } from '@/ts/connectors/ConnectorAccess'
import type { ConnectorScope } from '@/ts/connectors/ConnectorScope'

export type ConnectorConnect = {
    app: string
    scope?: ConnectorScope
    label?: string
    access?: ConnectorAccess
}