import type { EmailSource } from '@/ts/emails/EmailSource'

export type EmailAcceptedEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
    source: EmailSource | (string & {})
    recipients: number
}