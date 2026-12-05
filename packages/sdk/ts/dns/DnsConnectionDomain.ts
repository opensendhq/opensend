import type { DnsProvisionState } from '@/ts/dns/DnsProvisionState'

export type DnsConnectionDomain = {
    domainId: string
    domain: string | null
    zoneId: string | null
    zoneName: string | null
    state: DnsProvisionState | null
    records: number
    keepsMail: boolean
    busy: boolean
}