export type ContactSubscriptionEventData = {
    contactId: string
    email: string
    audienceIds: Array<string>
    broadcastId: string | null
    automationId: string | null
    unsubscribedAt?: string
    resubscribedAt?: string
}