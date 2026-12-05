import type { RequestScope } from '@/ts/core/RequestScope'

export type ThreadWaitOptions = RequestScope & {
    address?: string
    from?: string
    subject?: string
    since?: Date | string
    timeout?: number
}