import type { EmailSource } from '@/ts/emails/EmailSource'
import type { EmailTransport } from '@/ts/emails/EmailTransport'

export type EmailSentEventData = {
    emailId: string | null
    from?: string
    tags: Record<string, string>
    transport: EmailTransport | (string & {}) | null
    messageId?: string | null
    threadId?: string | null
    subject?: string | null
    trackedMessageId?: string | null
    source?: EmailSource | (string & {})
    simulated?: boolean
    test?: boolean
    note?: string
}