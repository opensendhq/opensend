import type { ListOptions } from '@/ts/core/ListOptions'

export type RuleRunListOptions = ListOptions & {
    ruleId?: string
    ruleIds?: Array<string>
    threadId?: string
}