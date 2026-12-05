import type { ListOptions } from '@/ts/core/ListOptions'

export type RuleListOptions = ListOptions & {
    enabled?: boolean
    q?: string
}