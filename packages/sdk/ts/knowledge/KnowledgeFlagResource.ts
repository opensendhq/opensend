import type { KnowledgeFlagKind } from '@/ts/knowledge/KnowledgeFlagKind'
import type { KnowledgeFlagStatus } from '@/ts/knowledge/KnowledgeFlagStatus'

export type KnowledgeFlagResource = {
    object: 'knowledge_flag'
    id: string
    kind: KnowledgeFlagKind
    status: KnowledgeFlagStatus
    sourceId: string
    sourceTitle: string
    otherSourceId: string
    otherSourceTitle: string
    detail: string | null
    score: number
    createdAt: string
}