import type { KnowledgeKind } from '@/ts/knowledge/KnowledgeKind'
import type { KnowledgeLevel } from '@/ts/knowledge/KnowledgeLevel'

export type KnowledgeSearchHit = {
    sourceId: string
    title: string
    kind: KnowledgeKind
    scope: string
    level: KnowledgeLevel
    url: string | null
    heading: string
    text: string
    score: number
}