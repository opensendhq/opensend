export type ThreadDeliveryResource = {
    object: 'thread_delivery'
    threadId: string
    recipients: number
    bounced: number
    complained: number
    failed: number
    suppressed: number
    partialSends: number
    reason: string | null
}