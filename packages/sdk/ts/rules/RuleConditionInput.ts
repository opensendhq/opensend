import type { RuleCondition } from '@/ts/rules/RuleCondition'
import type { RuleField } from '@/ts/rules/RuleField'
import type { RuleOperator } from '@/ts/rules/RuleOperator'

export type RuleConditionInput = Partial<RuleCondition> & {
    field: RuleField
    op: RuleOperator
    value: string
}