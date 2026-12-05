import type { KnowledgeItemResource } from '@/ts/knowledge/KnowledgeItemResource'
import type { KnowledgeSuggestionResource } from '@/ts/knowledge/KnowledgeSuggestionResource'

export type KnowledgeSuggestionAcceptedResource = {
    object: 'knowledge_suggestion_accepted'
    suggestion: KnowledgeSuggestionResource
    item: KnowledgeItemResource
}