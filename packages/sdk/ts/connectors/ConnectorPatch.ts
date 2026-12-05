import type { ConnectorAccess } from '@/ts/connectors/ConnectorAccess'

export type ConnectorPatch = {
    label?: string | null
    access?: ConnectorAccess
    paused?: boolean
}