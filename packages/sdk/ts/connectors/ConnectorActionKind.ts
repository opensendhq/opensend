import type { ConnectorActionKinds } from '@/data/constants/Connectors'

export type ConnectorActionKind = ConnectorActionKinds[keyof ConnectorActionKinds]