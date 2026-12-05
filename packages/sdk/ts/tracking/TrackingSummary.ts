import type { EmailSource } from '@/ts/emails/EmailSource'
import type { TrackingLinkResource } from '@/ts/tracking/TrackingLinkResource'
import type { TrackingRecipientResource } from '@/ts/tracking/TrackingRecipientResource'

export type TrackingSummary = {
    id: string
    sendId: string | null
    threadId: string | null
    messageId: string | null
    subject: string | null
    from: string
    source: EmailSource | (string & {})
    sentAt: string | null
    opens: boolean
    clicks: boolean
    opened: boolean
    clicked: boolean
    attributable: boolean
    openCount: number
    clickCount: number
    openCountRaw: number
    clickCountRaw: number
    firstOpenAt: string | null
    lastOpenAt: string | null
    firstClickAt: string | null
    lastClickAt: string | null
    recipients: Array<TrackingRecipientResource>
    links: Array<TrackingLinkResource>
}