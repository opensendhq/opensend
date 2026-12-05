import type { RuleActionType } from '@/ts/rules/RuleActionType'

export type RuleAction = {
    type: RuleActionType
    value?: string
}