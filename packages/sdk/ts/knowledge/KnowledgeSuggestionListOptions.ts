import type { ListOptions } from '@/ts/core/ListOptions'
import type { KnowledgeSuggestionKind } from '@/ts/knowledge/KnowledgeSuggestionKind'
import type { KnowledgeSuggestionStatus } from '@/ts/knowledge/KnowledgeSuggestionStatus'

export type KnowledgeSuggestionListOptions = ListOptions & {
    kind?: KnowledgeSuggestionKind
    status?: KnowledgeSuggestionStatus
}