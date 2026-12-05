import type { KnowledgeLevel } from '@/ts/knowledge/KnowledgeLevel'
import type { KnowledgeSuggestionKind } from '@/ts/knowledge/KnowledgeSuggestionKind'
import type { KnowledgeSuggestionStatus } from '@/ts/knowledge/KnowledgeSuggestionStatus'

export type KnowledgeSuggestionResource = {
    object: 'knowledge_suggestion'
    id: string
    kind: KnowledgeSuggestionKind
    status: KnowledgeSuggestionStatus
    scope: string
    level: KnowledgeLevel
    title: string
    body: string | null
    occurrences: number
    threadId: string | null
    sourceId: string | null
    createdAt: string
    updatedAt: string
    decidedAt: string | null
}