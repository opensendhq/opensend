import type { RequestScope } from '@/ts/core/RequestScope'

export type SessionSweepOptions = RequestScope & {
    connectedApps?: boolean
}