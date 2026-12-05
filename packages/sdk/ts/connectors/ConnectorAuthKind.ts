import type { ConnectorAuthKinds } from '@/data/constants/Connectors'

export type ConnectorAuthKind = ConnectorAuthKinds[keyof ConnectorAuthKinds]