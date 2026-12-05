import type { RuleTestWarningCode } from '@/ts/rules/RuleTestWarningCode'

export type RuleTestResource = {
    object: 'rule_test'
    ruleId: string
    scanned: number
    matched: number
    wouldApply: Array<string>
    messages: Array<{ threadId: string, from: string, subject: string, receivedAt: string | null }>
    warnings: Array<{
        code: RuleTestWarningCode | (string & {})
        value: string
    }>
}