import type { SubscriptionDestination } from '@/ts/subscriptions/SubscriptionDestination'

export type SubscriptionMove = {
    destination: SubscriptionDestination
    labelId?: string | null
    future?: boolean
    ruleName?: string | null
}