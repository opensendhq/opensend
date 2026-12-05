import type { RuleAction } from '@/ts/rules/RuleAction'
import type { RuleCondition } from '@/ts/rules/RuleCondition'
import type { RuleMatchMode } from '@/ts/rules/RuleMatchMode'

export type RuleResource = {
    object: 'rule'
    id: string
    name: string
    description: string | null
    enabled: boolean
    position: number
    match: RuleMatchMode
    conditions: Array<RuleCondition>
    actions: Array<RuleAction>
    stopProcessing: boolean
    lastMatchedAt: string | null
    matchCount: number
    createdAt: string
    updatedAt: string
}