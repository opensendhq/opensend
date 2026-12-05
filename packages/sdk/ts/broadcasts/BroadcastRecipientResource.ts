export type BroadcastRecipientResource = {
    object: 'broadcast_recipient'
    emailId: string
    contactId: string | null
    email: string
    name: string | null
    status: string
    sentAt: string | null
    deliveredAt: string | null
    bouncedAt: string | null
    complainedAt: string | null
    failure: string | null
    opens: number
    firstOpenAt: string | null
    clicks: number
    firstClickAt: string | null
    unsubscribedAt: string | null
}