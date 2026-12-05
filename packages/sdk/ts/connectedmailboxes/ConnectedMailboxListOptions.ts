import type { RequestScope } from '@/ts/core/RequestScope'

export type ConnectedMailboxListOptions = RequestScope & {
    q?: string
}