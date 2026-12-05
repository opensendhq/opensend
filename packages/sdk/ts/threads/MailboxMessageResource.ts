import type { MailboxMessageAddress } from '@/ts/threads/MailboxMessageAddress'
import type { MailboxMessageAttachment } from '@/ts/threads/MailboxMessageAttachment'
import type { MailboxMessageHeader } from '@/ts/threads/MailboxMessageHeader'
import type { WebhookEncryption } from '@/ts/webhooks/WebhookEncryption'

export type MailboxMessageResource = {
    object: 'message'
    id: string
    threadId: string
    messageId: string | null
    from: MailboxMessageAddress
    to: Array<MailboxMessageAddress>
    cc: Array<MailboxMessageAddress>
    bcc: Array<MailboxMessageAddress>
    replyTo: Array<MailboxMessageAddress>
    subject: string
    date: string | null
    draft: boolean
    inReplyTo: string | null
    references: Array<string>
    text: string | null
    html: string | null
    attachments: Array<MailboxMessageAttachment>
    headers: Array<MailboxMessageHeader>
    encryption: WebhookEncryption | null
    promptInjection: boolean
}