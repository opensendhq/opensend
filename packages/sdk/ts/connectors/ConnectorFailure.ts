import type { ConnectorFailures } from '@/data/constants/Connectors'

export type ConnectorFailure = ConnectorFailures[keyof ConnectorFailures]