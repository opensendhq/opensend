import type { RequestScope } from '@/ts/core/RequestScope'

export type ListOptions = RequestScope & {
    limit?: number
    cursor?: string
}