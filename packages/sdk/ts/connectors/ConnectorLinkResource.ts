import type { ConnectorResource } from '@/ts/connectors/ConnectorResource'

export type ConnectorLinkResource = ConnectorResource & {
    connectUrl: string
    connectExpiresAt: string
}