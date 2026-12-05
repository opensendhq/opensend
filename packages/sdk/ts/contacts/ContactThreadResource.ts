export type ContactThreadResource = {
    object: 'thread'
    id: string
    subject: string | null
    from: { name: string | null, email: string } | null
    receivedAt: string | null
    messageCount: number
    hasUnread: boolean
    labels: Array<{ id: string, name: string }>
}