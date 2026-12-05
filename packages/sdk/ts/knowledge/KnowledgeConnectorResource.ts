import type { KnowledgeConnectorKind } from '@/ts/knowledge/KnowledgeConnectorKind'
import type { KnowledgeConnectorStatus } from '@/ts/knowledge/KnowledgeConnectorStatus'
import type { KnowledgeFailure } from '@/ts/knowledge/KnowledgeFailure'
import type { KnowledgeLevel } from '@/ts/knowledge/KnowledgeLevel'
import type { KnowledgeRefreshDays } from '@/ts/knowledge/KnowledgeRefreshDays'

export type KnowledgeConnectorResource = {
    object: 'knowledge_connector'
    id: string
    kind: KnowledgeConnectorKind
    scope: string
    level: KnowledgeLevel
    title: string
    url: string
    refreshDays: KnowledgeRefreshDays | null
    pageLimit: number
    status: KnowledgeConnectorStatus
    failure: KnowledgeFailure | null
    items: number
    lastSyncAt: string | null
    nextSyncAt: string | null
    createdAt: string
    updatedAt: string
}