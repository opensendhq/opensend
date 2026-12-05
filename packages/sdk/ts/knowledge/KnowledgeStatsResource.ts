import type { KnowledgeStatsDay } from '@/ts/knowledge/KnowledgeStatsDay'
import type { KnowledgeStatsItem } from '@/ts/knowledge/KnowledgeStatsItem'

export type KnowledgeStatsResource = {
    object: 'knowledge_stats'
    days: number
    uses: number
    empty: number
    coverage: number
    bySurface: Record<string, number>
    series: Array<KnowledgeStatsDay>
    topItems: Array<KnowledgeStatsItem>
    unusedItems: number
    pendingSuggestions: number
    openQuestions: number
    openFlags: number
}