export type DomainUnsubscribeResultResource = {
    object: 'domain_unsubscribe'
    domain: string
    unsubscribed: number
    skipped: number
    failed: number
    binned: number
    archived: number
}