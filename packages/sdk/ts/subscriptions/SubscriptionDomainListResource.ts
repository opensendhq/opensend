import type { SubscriptionDomainResource } from '@/ts/subscriptions/SubscriptionDomainResource'

export type SubscriptionDomainListResource = {
    object: 'list'
    data: Array<SubscriptionDomainResource>
    total: number
    counts: { active: number, kept: number, unsubscribed: number }
    hasMore: boolean
}