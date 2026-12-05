export type EmailCheck = {
    subject?: string
    html?: string
    text?: string
    from?: string
    fromName?: string
    replyTo?: string
    replying?: boolean
    attachmentNames?: Array<string>
}