import type { ConnectorAccessLevels } from '@/data/constants/Connectors'

export type ConnectorAccess = ConnectorAccessLevels[keyof ConnectorAccessLevels]