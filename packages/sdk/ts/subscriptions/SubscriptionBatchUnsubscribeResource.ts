import type { SubscriptionBatchRefusal } from '@/ts/subscriptions/SubscriptionBatchRefusal'

export type SubscriptionBatchUnsubscribeResource = {
    object: 'subscription_batch_unsubscribe'
    unsubscribed: Array<string>
    links: Array<{ id: string, url: string }>
    skipped: Array<{ id: string, reason: SubscriptionBatchRefusal }>
    failed: Array<string>
    missing: Array<string>
    binned: number
    archived: number
}