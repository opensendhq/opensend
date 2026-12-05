export type EmailComplainedEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
    recipients: Array<string>
    updated: Array<string>
    complaintFeedbackType: string | null
    suppressed: Array<string>
}