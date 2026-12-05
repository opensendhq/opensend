import type { PlanId } from '@/ts/billing/PlanId'
import type { KnowledgeAllowance } from '@/ts/knowledge/KnowledgeAllowance'

export type KnowledgeUsageResource = {
    object: 'knowledge_usage'
    plan: PlanId
    sources: number
    chars: number
    limits: KnowledgeAllowance
}