export type BroadcastPreviewResource = {
    object: 'broadcast_preview'
    audienceIds: Array<string>
    excludeAudienceIds: Array<string>
    segmentId: string | null
    recipients: number
    unsubscribed: number
    suppressed: number
}