import type { ApiKeyMode } from '@/ts/common/ApiKeyMode'
import type { EmailRecipientResource } from '@/ts/emails/EmailRecipientResource'
import type { EmailSource } from '@/ts/emails/EmailSource'
import type { EmailStatus } from '@/ts/emails/EmailStatus'
import type { EmailTrackingSummary } from '@/ts/emails/EmailTrackingSummary'
import type { EmailTranslationResource } from '@/ts/emails/EmailTranslationResource'
import type { EmailTransport } from '@/ts/emails/EmailTransport'
import type { SendStream } from '@/ts/sending/SendStream'
import type { TrackingSummary } from '@/ts/tracking/TrackingSummary'

export type EmailResource = {
    object: 'email'
    id: string
    status: EmailStatus
    mode: ApiKeyMode
    from: string
    subject: string | null
    messageId: string | null
    threadId: string | null
    transport: EmailTransport | (string & {}) | null
    attempts: number
    lastError: string | null
    scheduledAt: string | null
    cancellableUntil: string | null
    sentAt: string | null
    tags: Record<string, string>
    broadcastId: string | null
    source: EmailSource | (string & {})
    stream: SendStream
    createdAt: string
    recipients?: Array<EmailRecipientResource>
    tracking?: EmailTrackingSummary | TrackingSummary
    translation?: EmailTranslationResource
}