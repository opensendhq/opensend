import type { ConnectorCallStatuses } from '@/data/constants/Connectors'

export type ConnectorCallStatus = ConnectorCallStatuses[keyof ConnectorCallStatuses]