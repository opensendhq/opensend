import type { DnsAccount } from '@/ts/dns/DnsAccount'
import type { DnsConnectionStatus } from '@/ts/dns/DnsConnectionStatus'

export type DnsConnectionRef = {
    id: string
    status: DnsConnectionStatus
    subject: string
    accounts: Array<DnsAccount>
}