import type { KnowledgeRefreshDays } from '@/ts/knowledge/KnowledgeRefreshDays'

export type KnowledgeLinkCreate = {
    scope?: string
    url: string
    title?: string
    refreshDays?: KnowledgeRefreshDays | null
}