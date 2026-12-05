export type EmailBouncedEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
    recipients: Array<string>
    updated: Array<string>
    bounceType: string | null
    bounceSubType: string | null
    permanent: boolean
    suppressed: Array<string>
    diagnostic: string | null
}