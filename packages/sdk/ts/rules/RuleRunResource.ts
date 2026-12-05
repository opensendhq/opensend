export type RuleRunResource = {
    object: 'rule_run'
    id: string
    ruleId: string
    ruleName: string
    threadId: string
    messageId: string | null
    sender: string
    subject: string
    actions: Array<string>
    failures: Array<string>
    createdAt: string
}