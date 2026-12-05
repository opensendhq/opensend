import type { KnowledgeSearchHit } from '@/ts/knowledge/KnowledgeSearchHit'

export type KnowledgeSearchResource = {
    object: 'knowledge_search'
    query: string
    hits: Array<KnowledgeSearchHit>
    reranked: boolean
}