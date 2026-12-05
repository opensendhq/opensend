import type { ConnectorPauseReasons } from '@/data/constants/Connectors'

export type ConnectorPauseReason = ConnectorPauseReasons[keyof ConnectorPauseReasons]