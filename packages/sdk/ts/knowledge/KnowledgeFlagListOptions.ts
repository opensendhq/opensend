import type { RequestScope } from '@/ts/core/RequestScope'

export type KnowledgeFlagListOptions = RequestScope & {
    itemId?: string
    limit?: number
}