export type EmailSuppressedEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
    recipients: Array<string>
    reason: string
}