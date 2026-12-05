import type { RuleAction } from '@/ts/rules/RuleAction'
import type { RuleConditionInput } from '@/ts/rules/RuleConditionInput'
import type { RuleMatchMode } from '@/ts/rules/RuleMatchMode'

export type RulePatch = {
    name?: string
    description?: string | null
    enabled?: boolean
    match?: RuleMatchMode
    conditions?: Array<RuleConditionInput>
    actions?: Array<RuleAction>
    stopProcessing?: boolean
    position?: number
}