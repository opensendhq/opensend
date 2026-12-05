import type { KnowledgeRefreshDays } from '@/ts/knowledge/KnowledgeRefreshDays'

export type KnowledgePatch = {
    title?: string
    body?: string
    scope?: string
    pinned?: boolean
    url?: string
    refreshDays?: KnowledgeRefreshDays | null
}