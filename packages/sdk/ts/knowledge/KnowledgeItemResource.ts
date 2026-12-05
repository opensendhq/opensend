import type { KnowledgeFailure } from '@/ts/knowledge/KnowledgeFailure'
import type { KnowledgeKind } from '@/ts/knowledge/KnowledgeKind'
import type { KnowledgeLevel } from '@/ts/knowledge/KnowledgeLevel'
import type { KnowledgeOrigin } from '@/ts/knowledge/KnowledgeOrigin'
import type { KnowledgeRefreshDays } from '@/ts/knowledge/KnowledgeRefreshDays'
import type { KnowledgeStatus } from '@/ts/knowledge/KnowledgeStatus'

export type KnowledgeItemResource = {
    object: 'knowledge_item'
    id: string
    kind: KnowledgeKind
    scope: string
    level: KnowledgeLevel
    title: string
    url: string | null
    fileName: string | null
    mimeType: string | null
    sizeBytes: number | null
    pinned: boolean
    status: KnowledgeStatus
    failure: KnowledgeFailure | null
    chunks: number
    chars: number
    origin: KnowledgeOrigin
    createdBy: string | null
    createdAt: string
    updatedAt: string
    indexedAt: string | null
    refreshDays: KnowledgeRefreshDays | null
    nextRefreshAt: string | null
    connectorId: string | null
    threadId: string | null
    uses: number
    lastUsedAt: string | null
    flags: number
}