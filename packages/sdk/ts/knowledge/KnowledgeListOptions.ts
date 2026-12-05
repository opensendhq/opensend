import type { ListOptions } from '@/ts/core/ListOptions'
import type { KnowledgeKind } from '@/ts/knowledge/KnowledgeKind'
import type { KnowledgeLevel } from '@/ts/knowledge/KnowledgeLevel'
import type { KnowledgeStatus } from '@/ts/knowledge/KnowledgeStatus'

export type KnowledgeListOptions = ListOptions & {
    scope?: string
    level?: KnowledgeLevel
    kind?: KnowledgeKind
    status?: KnowledgeStatus
    pinned?: boolean
    q?: string
}