import type { LiveSendStatus } from '@/ts/liveevents/LiveSendStatus'

export type LiveMessageStatusChangedData = {
    addresses: Array<string>
    threadId: string | null
    messageId: string | null
    emailId: string | null
    status: LiveSendStatus
    recipients: Array<string>
}