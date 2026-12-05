import type { RequestScope } from '@/ts/core/RequestScope'
import type { SubscriptionSort } from '@/ts/subscriptions/SubscriptionSort'
import type { SubscriptionStatus } from '@/ts/subscriptions/SubscriptionStatus'

export type SubscriptionListOptions = RequestScope & {
    status?: SubscriptionStatus
    q?: string
    sort?: SubscriptionSort
    suggested?: boolean
    limit?: number
    offset?: number
    address?: string
}