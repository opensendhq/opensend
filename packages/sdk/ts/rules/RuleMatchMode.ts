import type { RULE_MATCH_MODES } from '@/data/constants/Rules'

export type RuleMatchMode = (typeof RULE_MATCH_MODES)[keyof typeof RULE_MATCH_MODES]