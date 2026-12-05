import type { ConnectorAuthKind } from '@/ts/connectors/ConnectorAuthKind'
import type { ConnectorCategoryResource } from '@/ts/connectors/ConnectorCategoryResource'

export type ConnectorAppResource = {
    object: 'connector_app'
    slug: string
    name: string
    description: string
    logo: string | null
    website: string | null
    categories: Array<ConnectorCategoryResource>
    actions: number
    auth: ConnectorAuthKind | null
    connectable: boolean
}