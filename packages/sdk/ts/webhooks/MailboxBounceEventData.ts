import type { EmailReceivedEventData } from '@/ts/webhooks/EmailReceivedEventData'
import type { MailboxBounceOutcome } from '@/ts/webhooks/MailboxBounceOutcome'

export type MailboxBounceEventData = Omit<EmailReceivedEventData, 'content' | 'raw' | 'tap'> & {
    outcome: MailboxBounceOutcome
    status: string | null
    correlated: boolean
    recipients: Array<string>
}