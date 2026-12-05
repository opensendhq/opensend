import type { EmailReceivedEventData } from '@/ts/webhooks/EmailReceivedEventData'

export type EmailRepliedEventData = Omit<EmailReceivedEventData, 'attachments' | 'spam' | 'muted' | 'encryption' | 'rules' | 'content' | 'raw' | 'tap'> & {
    repliesTo: string
}