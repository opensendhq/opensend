import type { RuleField } from '@/ts/rules/RuleField'
import type { RuleOperator } from '@/ts/rules/RuleOperator'

export type RuleCondition = {
    field: RuleField
    op: RuleOperator
    value: string
    header?: string
    negate: boolean
}