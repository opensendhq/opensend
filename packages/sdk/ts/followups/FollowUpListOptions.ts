import type { RequestScope } from '@/ts/core/RequestScope'
import type { FollowUpStatus } from '@/ts/followups/FollowUpStatus'

export type FollowUpListOptions = RequestScope & {
    status?: FollowUpStatus
    threadId?: string
    limit?: number
}