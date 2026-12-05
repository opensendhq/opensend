import type { KnowledgeConnectorKind } from '@/ts/knowledge/KnowledgeConnectorKind'
import type { KnowledgeRefreshDays } from '@/ts/knowledge/KnowledgeRefreshDays'

export type KnowledgeConnectorCreate = {
    kind: KnowledgeConnectorKind
    url: string
    scope?: string
    title?: string
    refreshDays?: KnowledgeRefreshDays | null
    pageLimit?: number
}