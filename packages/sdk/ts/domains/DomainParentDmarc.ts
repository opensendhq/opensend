export type DomainParentDmarc = {
    domain: string
    record: string | null
    policy: string | null
    subdomainPolicy: string | null
    percent: number
    readable: boolean
    enforced: boolean
}