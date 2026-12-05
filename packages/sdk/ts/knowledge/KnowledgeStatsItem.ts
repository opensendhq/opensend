import type { KnowledgeKind } from '@/ts/knowledge/KnowledgeKind'

export type KnowledgeStatsItem = {
    id: string
    title: string
    kind: KnowledgeKind
    scope: string
    uses: number
    lastUsedAt: string | null
}