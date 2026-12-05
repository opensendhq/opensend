import type { SubscriptionResource } from '@/ts/subscriptions/SubscriptionResource'

export type SubscriptionListResource = {
    object: 'list'
    data: Array<SubscriptionResource>
    total: number
    counts: { active: number, kept: number, unsubscribed: number }
    hasMore: boolean
}