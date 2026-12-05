import type { DnsAccount } from '@/ts/dns/DnsAccount'
import type { DnsConnectionDomain } from '@/ts/dns/DnsConnectionDomain'
import type { DnsConnectionStatus } from '@/ts/dns/DnsConnectionStatus'

export type DnsConnectionResource = {
    object: 'dns_connection'
    id: string
    provider: string
    subject: string
    accounts: Array<DnsAccount>
    status: DnsConnectionStatus
    lastVerifiedAt: string | null
    lastError: string | null
    createdAt: string
    domains: Array<DnsConnectionDomain>
    records: number
    removable: boolean
}