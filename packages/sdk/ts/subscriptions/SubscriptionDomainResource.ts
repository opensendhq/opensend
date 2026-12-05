export type SubscriptionDomainResource = {
    object: 'subscription_domain'
    domain: string
    name: string
    sampleEmail: string
    senders: number
    unsubscribable: number
    unread: number
    recent: number
    total: number
    readPercent: number
    sinceUnsubscribed: number
    lastSeenAt: string
}