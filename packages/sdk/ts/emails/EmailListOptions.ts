import type { EmailStatus } from '@/ts/emails/EmailStatus'
import type { ListOptions } from '@/ts/core/ListOptions'

export type EmailListOptions = ListOptions & {
    status?: EmailStatus | Array<EmailStatus>
    from?: string
    broadcastId?: string
    scheduledFrom?: Date | string
    scheduledTo?: Date | string
    since?: Date | string
    until?: Date | string
    recipient?: string
    tag?: string
}