import type { SubscriptionDestination } from '@/ts/subscriptions/SubscriptionDestination'
import type { SubscriptionStatus } from '@/ts/subscriptions/SubscriptionStatus'
import type { UnsubscribeMethod } from '@/ts/subscriptions/UnsubscribeMethod'

export type SubscriptionResource = {
    object: 'subscription'
    id: string
    senderEmail: string
    senderName: string | null
    recipient: string
    status: SubscriptionStatus
    method: UnsubscribeMethod | null
    linkUrl: string | null
    unread: number
    recent: number
    total: number
    readPercent: number
    suggested: boolean
    sinceUnsubscribed: number
    lastSeenAt: string
    unsubscribedAt: string | null
    unsubscribedWith: UnsubscribeMethod | null
    future: { ruleId: string, destination: SubscriptionDestination, labelId: string | null } | null
}