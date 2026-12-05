export type DeletedDomainResource = {
    object: 'domain'
    id: string
    domain: string
    deleted: true
    mailboxPurged: boolean
    leftBehind: Array<string>
}