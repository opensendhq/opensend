import type { RULE_TEST_WARNING_CODES } from '@/data/constants/Rules'

export type RuleTestWarningCode = (typeof RULE_TEST_WARNING_CODES)[keyof typeof RULE_TEST_WARNING_CODES]