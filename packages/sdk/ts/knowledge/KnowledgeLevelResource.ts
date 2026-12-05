import type { KnowledgeLevel } from '@/ts/knowledge/KnowledgeLevel'

export type KnowledgeLevelResource = {
    object: 'knowledge_level'
    scope: string
    level: KnowledgeLevel
    writable: boolean
    items: number
}