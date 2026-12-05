import type { BroadcastStatus } from '@/ts/broadcasts/BroadcastStatus'

export type BroadcastEventData = {
    broadcastId: string
    status: BroadcastStatus
    subject: string
    fromEmail: string
    audienceIds: Array<string>
    recipients: number
    created: number
    skipped: number
    failed: number
    error: string | null
    at: string
}