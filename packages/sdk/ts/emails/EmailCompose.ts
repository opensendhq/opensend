import type { EmailComposeSend } from '@/ts/emails/EmailComposeSend'

export type EmailCompose = {
    prompt: string
    subject?: string
    from?: string
    template?: string
    templates?: boolean
    files?: boolean
    withSubject?: boolean
    draft?: string
    to?: Array<string>
    cc?: Array<string>
    bcc?: Array<string>
    send?: EmailComposeSend
    timeZone?: string
    threadId?: string
}