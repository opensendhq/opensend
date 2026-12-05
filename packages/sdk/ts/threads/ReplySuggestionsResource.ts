import type { KnowledgeSourceRef } from '@/ts/knowledge/KnowledgeSourceRef'
import type { ReplySuggestion } from '@/ts/threads/ReplySuggestion'
import type { ReplySuggestionState } from '@/ts/threads/ReplySuggestionState'

export type ReplySuggestionsResource = {
    object: 'reply_suggestions'
    threadId: string
    messageId: string | null
    state: ReplySuggestionState
    suggestions: ReplySuggestion[]
    sources: Array<KnowledgeSourceRef>
}