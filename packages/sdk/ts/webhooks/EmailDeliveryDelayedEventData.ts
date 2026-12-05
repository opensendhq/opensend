export type EmailDeliveryDelayedEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
    recipients: Array<string>
    updated: Array<string>
    delayType: string | null
    expirationTime: string | null
    diagnostic: string | null
}