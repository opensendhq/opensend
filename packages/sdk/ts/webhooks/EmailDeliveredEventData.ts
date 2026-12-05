export type EmailDeliveredEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
    recipients: Array<string>
    updated: Array<string>
    smtpResponse: string | null
}