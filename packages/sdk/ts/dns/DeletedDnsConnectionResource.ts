import type { DnsAccount } from '@/ts/dns/DnsAccount'
import type { DnsConnectionStatus } from '@/ts/dns/DnsConnectionStatus'
import type { DnsDetachResult } from '@/ts/dns/DnsDetachResult'

export type DeletedDnsConnectionResource = {
    object: 'dns_connection'
    id: string
    provider: string
    subject: string
    accounts: Array<DnsAccount>
    status: DnsConnectionStatus
    lastVerifiedAt: string | null
    lastError: string | null
    createdAt: string
    removed: boolean
    confirmed: boolean | null
    detached: DnsDetachResult | null
}