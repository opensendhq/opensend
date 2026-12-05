import type { RULE_ACTIONS } from '@/data/constants/Rules'

export type RuleActionType = (typeof RULE_ACTIONS)[keyof typeof RULE_ACTIONS]