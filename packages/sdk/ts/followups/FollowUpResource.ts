import type { FollowUpStatus } from '@/ts/followups/FollowUpStatus'

export type FollowUpResource = {
    object: 'follow_up'
    id: string
    threadId: string | null
    messageId: string | null
    emailId: string | null
    subject: string | null
    remindAt: string
    status: FollowUpStatus
    answeredAt: string | null
    firedAt: string | null
    createdAt: string
}