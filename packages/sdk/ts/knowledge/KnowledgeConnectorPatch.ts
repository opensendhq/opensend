import type { KnowledgeRefreshDays } from '@/ts/knowledge/KnowledgeRefreshDays'

export type KnowledgeConnectorPatch = {
    title?: string
    scope?: string
    refreshDays?: KnowledgeRefreshDays | null
    pageLimit?: number
}