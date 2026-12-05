import type { DnsAccount } from '@/ts/dns/DnsAccount'
import type { DnsConnectionStatus } from '@/ts/dns/DnsConnectionStatus'
import type { DnsZone } from '@/ts/dns/DnsZone'

export type DnsZoneCandidate = {
    connectionId: string
    subject: string
    status: DnsConnectionStatus
    accounts: Array<DnsAccount>
    account: DnsAccount | null
    zone: DnsZone
}