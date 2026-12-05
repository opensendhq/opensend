import type { ConnectorActionResource } from '@/ts/connectors/ConnectorActionResource'

export type ConnectorActionDetailResource = ConnectorActionResource & {
    input: Record<string, unknown>
}