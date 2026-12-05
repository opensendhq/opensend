import type { SubscriptionDestination } from '@/ts/subscriptions/SubscriptionDestination'

export type SubscriptionMoveMany = {
    destination: SubscriptionDestination
    labelId?: string | null
    future?: boolean
}