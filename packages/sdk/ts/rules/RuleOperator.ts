import type { RULE_OPERATORS } from '@/data/constants/Rules'

export type RuleOperator = (typeof RULE_OPERATORS)[keyof typeof RULE_OPERATORS]