import type { KnowledgeKind } from '@/ts/knowledge/KnowledgeKind'

export type KnowledgeSourceRef = {
    id: string
    title: string
    kind: KnowledgeKind
    scope: string
    url: string | null
}