export type SendingStreamWindow = {
    since: string
    until: string
    recipients: number
    bounced: number
    complained: number
    bounceRate: number
    complaintRate: number
}