export type EmailCancelledEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
}