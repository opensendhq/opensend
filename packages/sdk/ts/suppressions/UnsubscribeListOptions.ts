import type { ListOptions } from '@/ts/core/ListOptions'
import type { UnsubscribeSource } from '@/ts/suppressions/UnsubscribeSource'

export type UnsubscribeListOptions = ListOptions & {
    q?: string
    source?: UnsubscribeSource
}